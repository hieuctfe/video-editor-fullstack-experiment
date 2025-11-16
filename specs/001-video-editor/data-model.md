# Data Model: Browser-Based Video Editor with Server-Side Rendering

**Feature**: `001-video-editor` | **Date**: 2025-11-14
**Phase**: 1 (Design & Contracts)

## Overview

This document defines the data model for the video editor system. The model is designed to support deterministic rendering, version migrations, and clear separation between domain entities (packages/core) and persistence entities (apps/api database).

## Core Domain Model (packages/core/schema)

These types represent the video project structure and are serialized to JSON for storage and transmission.

### Project

Root entity containing all information needed to render a video composition.

```typescript
interface Project {
  id: string;                    // UUID
  version: number;               // Schema version for migrations
  seed: number;                  // RNG seed for deterministic rendering

  // Canvas settings
  width: number;                 // Canvas width in pixels (e.g., 1920)
  height: number;                // Canvas height in pixels (e.g., 1080)
  fps: number;                   // Frame rate (e.g., 30, 60)
  duration: number;              // Total duration in seconds

  // Visual settings
  background: Color | null;      // Background color (null = transparent)

  // Content
  tracks: Track[];               // Ordered list of tracks
  assets: Record<string, Asset>; // Asset ID -> Asset metadata
  fonts: FontSpec[];             // Fonts used in project

  // Audio settings
  sampleRate: number;            // Audio sample rate (e.g., 48000)
  audioMix?: AudioMixSettings;   // Global audio settings (optional)
}
```

**Validation Rules**:
- `id` must be valid UUID
- `version` must be positive integer
- `seed` must be integer (32-bit safe)
- `width`, `height` must be in range [1, 7680] (8K max)
- `fps` must be in range [1, 120]
- `duration` must be positive number
- `tracks` must contain at least 1 track
- `sampleRate` must be 44100 or 48000

**State Transitions**: None (projects are edited, not transitioned)

### Track

Horizontal container for clips on the timeline.

```typescript
interface Track {
  id: string;                    // UUID
  kind: 'video' | 'audio';       // Track type
  clips: Clip[];                 // Ordered clips (sorted by start time)
  name?: string;                 // Optional user-defined name
  muted?: boolean;               // If true, track doesn't contribute to output
}
```

**Validation Rules**:
- `id` must be unique within project
- `kind` must be 'video' or 'audio'
- `clips` must not overlap in time
- `clips` must be sorted by `start` time ascending

### Clip

A segment on a track with time bounds.

```typescript
interface Clip {
  id: string;                    // UUID
  start: number;                 // Start time in seconds
  end: number;                   // End time in seconds
  layer?: Layer;                 // Visual layer (for video tracks)
  audioAssetId?: string;         // Audio asset ref (for audio tracks)
  name?: string;                 // Optional user-defined name
}
```

**Validation Rules**:
- `id` must be unique within track
- `start` must be >= 0 and < `end`
- `end` must be <= project.duration
- Video track clips must have `layer`, not `audioAssetId`
- Audio track clips must have `audioAssetId`, not `layer`

### Layer

Visual content for a clip. Discriminated union by `kind`.

```typescript
type Layer = VideoLayer | ImageLayer | TextLayer | ShapeLayer;

interface VideoLayer {
  kind: 'video';
  assetId: string;               // Reference to video asset
  in: number;                    // Video start time (trim in)
  out: number;                   // Video end time (trim out)
  transform: Transform;          // Spatial transforms
  fx: FX[];                      // Applied effects
}

interface ImageLayer {
  kind: 'image';
  assetId: string;               // Reference to image asset
  transform: Transform;
  fx: FX[];
}

interface TextLayer {
  kind: 'text';
  text: string;                  // Text content (may contain \n for multiline)
  font: FontSpecRef;             // Font reference
  textStyle: TextStyle;          // Color, size, alignment, etc.
  transform: Transform;
  fx: FX[];
}

interface ShapeLayer {
  kind: 'shape';
  shape: ShapeSpec;              // Rectangle, circle, or custom path
  transform: Transform;
  fx: FX[];
}
```

**Validation Rules**:
- `assetId` must exist in `project.assets`
- VideoLayer: `in` must be >= 0 and < `out`
- VideoLayer: `out` must be <= video asset duration
- TextLayer: `text` must not be empty string
- TextLayer: `font` must reference valid font in `project.fonts`

### Transform

Spatial and opacity properties for a layer. Each property can be static or keyframed.

```typescript
interface Transform {
  anchor: Vec2;                  // Pivot point (0,0 = top-left, 1,1 = bottom-right)
  position: Keyframeable<Vec2>;  // Position offset (x, y in pixels)
  scale: Keyframeable<Vec2>;     // Scale factor (1 = 100%)
  rotation: Keyframeable<number>;// Rotation in degrees (0-360)
  opacity: Keyframeable<number>; // Opacity (0 = transparent, 1 = opaque)
}

type Keyframeable<T> = StaticValue<T> | KeyframedValue<T>;

interface StaticValue<T> {
  keyframes: [{ t: 0; value: T }]; // Single keyframe at t=0
}

interface KeyframedValue<T> {
  keyframes: Keyframe<T>[];      // Multiple keyframes (sorted by t)
}
```

**Validation Rules**:
- `anchor` components must be in range [0, 1]
- `position` is in pixels (no range limit)
- `scale` components must be > 0
- `rotation` is in degrees (normalized to [0, 360))
- `opacity` must be in range [0, 1]
- `keyframes` must be sorted by `t` ascending
- `keyframes` must have at least 1 element

**Transform application order**:
1. Translate to anchor point
2. Apply scale
3. Apply rotation
4. Translate to position
5. Apply opacity (alpha blending)

### Keyframe

Defines a property value at a specific time with easing.

```typescript
interface Keyframe<T> {
  t: number;                     // Time in seconds
  value: T;                      // Property value at this time
  ease?: Easing;                 // Easing curve (default: 'linear')
}

type Easing =
  | 'linear'
  | 'ease-in'
  | 'ease-out'
  | 'ease-in-out'
  | { cubic: [number, number, number, number] }; // Custom cubic bezier
```

**Interpolation**:
```typescript
// Evaluate keyframed property at time t
function evaluateAt<T>(keyframes: Keyframe<T>[], t: number): T {
  // 1. Find surrounding keyframes (k1, k2) where k1.t <= t < k2.t
  // 2. Calculate normalized progress: u = (t - k1.t) / (k2.t - k1.t)
  // 3. Apply easing: easedU = applyEasing(u, k1.ease)
  // 4. Interpolate: value = lerp(k1.value, k2.value, easedU)
  // 5. Return value
}
```

### Effect (FX)

Post-processing effects applied to layers. Discriminated union by `kind`.

```typescript
type FX = DropShadow | Blur | ColorMatrix | Glow | ChromaKey | CustomShader;

interface DropShadow {
  kind: 'dropShadow';
  offset: Vec2;                  // Shadow offset (x, y in pixels)
  color: Color;                  // Shadow color
  blur: number;                  // Blur radius in pixels
  opacity?: number;              // Shadow opacity (default 1)
}

interface Blur {
  kind: 'blur';
  radius: number;                // Blur radius in pixels (0-100)
}

interface ColorMatrix {
  kind: 'colorMatrix';
  matrix: number[];              // 5x4 matrix (20 values) for RGBA transformation
}

interface Glow {
  kind: 'glow';
  color: Color;                  // Glow color
  intensity: number;             // Glow strength (0-10)
  radius: number;                // Glow radius in pixels
}

interface ChromaKey {
  kind: 'chromaKey';
  targetColor: Color;            // Color to key out (e.g., green)
  tolerance: number;             // Color distance threshold (0-1)
  softness?: number;             // Edge softness (0-1, default 0)
}

interface CustomShader {
  kind: 'customShader';
  fragmentShader: string;        // GLSL fragment shader code
  uniforms?: Record<string, any>;// Shader uniform values
}
```

**Validation Rules**:
- DropShadow: `blur` must be >= 0
- Blur: `radius` must be in range [0, 100]
- ColorMatrix: `matrix` must have exactly 20 elements
- Glow: `intensity` must be in range [0, 10]
- ChromaKey: `tolerance` must be in range [0, 1]
- CustomShader: `fragmentShader` must be valid GLSL

### Supporting Types

```typescript
interface Vec2 {
  x: number;
  y: number;
}

interface Color {
  r: number;  // Red (0-255)
  g: number;  // Green (0-255)
  b: number;  // Blue (0-255)
  a: number;  // Alpha (0-1)
}

interface FontSpecRef {
  id: string; // Reference to FontSpec in project.fonts
}

interface FontSpec {
  id: string;
  family: string;                // Font family name (e.g., "Arial")
  weight: number;                // Font weight (100-900)
  style: 'normal' | 'italic';
  url?: string;                  // Webfont URL (browser only)
  path?: string;                 // File path (server only)
}

interface TextStyle {
  fontSize: number;              // Font size in pixels
  color: Color;                  // Text color
  align: 'left' | 'center' | 'right';
  baseline: 'top' | 'middle' | 'bottom';
  lineHeight?: number;           // Line height multiplier (default 1.2)
  letterSpacing?: number;        // Letter spacing in pixels (default 0)
}

interface ShapeSpec {
  type: 'rectangle' | 'circle' | 'path';
  fill?: Color;                  // Fill color (optional)
  stroke?: {
    color: Color;
    width: number;               // Stroke width in pixels
  };
  // Rectangle
  width?: number;                // Required for rectangle
  height?: number;               // Required for rectangle
  // Circle
  radius?: number;               // Required for circle
  // Path
  path?: string;                 // SVG path string (required for path)
}

interface AudioMixSettings {
  lufsTarget?: number;           // Loudness target (default -16 LUFS)
  limiterEnabled?: boolean;      // Enable final limiter (default true)
  limiterThreshold?: number;     // Limiter threshold in dB (default -1)
}

interface Asset {
  id: string;                    // UUID
  filename: string;              // Original filename
  type: 'image' | 'video' | 'audio';
  mimeType: string;              // e.g., "image/png", "video/mp4"
  size: number;                  // File size in bytes
  url?: string;                  // URL for access (signed URL)

  // Dimensions (for image/video)
  width?: number;
  height?: number;

  // Duration (for video/audio)
  duration?: number;             // Duration in seconds

  // Transcoding status
  status: 'pending' | 'processing' | 'ready' | 'error';
  transcodedUrl?: string;        // Proxy/optimized version URL
}
```

## Persistence Model (apps/api/prisma)

These models represent database tables for user data, projects, and jobs. Uses Prisma schema.

### Database Schema

```prisma
// infra/prisma/schema.prisma

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  password  String   // Hashed with bcrypt
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relations
  projects  Project[]
  assets    Asset[]
  exportJobs ExportJob[]
}

model Project {
  id        String   @id @default(uuid())
  name      String
  data      Json     // Project JSON (entire Project entity)
  ownerId   String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relations
  owner User @relation(fields: [ownerId], references: [id], onDelete: Cascade)
  collaborators ProjectCollaborator[]
  exportJobs    ExportJob[]

  @@index([ownerId])
}

model ProjectCollaborator {
  id        String   @id @default(uuid())
  projectId String
  userId    String
  role      String   // 'owner' | 'editor' | 'viewer'
  createdAt DateTime @default(now())

  // Relations
  project Project @relation(fields: [projectId], references: [id], onDelete: Cascade)

  @@unique([projectId, userId])
  @@index([userId])
}

model Asset {
  id            String   @id @default(uuid())
  filename      String
  type          String   // 'image' | 'video' | 'audio'
  mimeType      String
  size          BigInt
  bucketKey     String   // S3 object key
  width         Int?
  height        Int?
  duration      Float?
  status        String   @default("pending") // 'pending' | 'processing' | 'ready' | 'error'
  transcodedKey String?  // Transcoded version S3 key
  ownerId       String
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  // Relations
  owner User @relation(fields: [ownerId], references: [id], onDelete: Cascade)

  @@index([ownerId])
  @@index([status])
}

model Font {
  id        String   @id @default(uuid())
  family    String
  weight    Int
  style     String   // 'normal' | 'italic'
  bucketKey String   // S3 object key for TTF/OTF file
  metadata  Json     // Font metrics, glyph count, etc.
  createdAt DateTime @default(now())

  @@unique([family, weight, style])
}

model ExportJob {
  id         String   @id @default(uuid())
  projectId  String
  userId     String
  settings   Json     // Export settings (resolution, fps, format)
  status     String   @default("pending") // 'pending' | 'processing' | 'completed' | 'failed'
  progress   Float    @default(0) // 0-1
  outputKey  String?  // S3 key for output video
  error      String?  // Error message if failed
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
  completedAt DateTime?

  // Relations
  project Project @relation(fields: [projectId], references: [id], onDelete: Cascade)
  user    User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  events  JobEvent[]

  @@index([userId])
  @@index([status])
  @@index([createdAt])
}

model JobEvent {
  id        String   @id @default(uuid())
  jobId     String
  type      String   // 'started' | 'progress' | 'completed' | 'failed'
  message   String?
  metadata  Json?    // Additional event data
  createdAt DateTime @default(now())

  // Relations
  job ExportJob @relation(fields: [jobId], references: [id], onDelete: Cascade)

  @@index([jobId])
  @@index([createdAt])
}
```

### Entity Relationships

```
User
├─> Project (one-to-many)
├─> Asset (one-to-many)
└─> ExportJob (one-to-many)

Project
├─> ProjectCollaborator (one-to-many)
└─> ExportJob (one-to-many)

ExportJob
└─> JobEvent (one-to-many)

Font (standalone, shared across users)
```

### Validation Rules (Database Level)

1. **User**:
   - `email` must be valid email format (checked in application layer)
   - `password` must be hashed with bcrypt (>= 10 rounds)

2. **Project**:
   - `data` must be valid Project JSON (validated with Zod)
   - `name` must be 1-255 characters

3. **Asset**:
   - `status` must be one of: pending, processing, ready, error
   - `type` must be one of: image, video, audio
   - `bucketKey` must be unique (ensured by S3)

4. **ExportJob**:
   - `status` must be one of: pending, processing, completed, failed
   - `progress` must be in range [0, 1]
   - `completedAt` set only when status = completed

5. **ProjectCollaborator**:
   - `role` must be one of: owner, editor, viewer
   - Unique constraint on (projectId, userId) prevents duplicate collaborators

## State Machines

### Export Job State Machine

```
pending ──┐
          │
          v
      processing ──┐
          │        │
          v        v
      completed  failed
```

**Transitions**:
- `pending` → `processing`: Worker picks up job from queue
- `processing` → `completed`: Export succeeds, output uploaded to S3
- `processing` → `failed`: Export fails (rendering error, encoding error, upload error)
- No transitions from `completed` or `failed` (terminal states)

**Events**:
- `started`: Job moved from pending to processing
- `progress`: Job progress updated (0-1)
- `completed`: Job finished successfully
- `failed`: Job encountered error

### Asset Status State Machine

```
pending ──> processing ──┐
                         │
                         v
                      ready
                         │
                         v (optional)
                      error
```

**Transitions**:
- `pending` → `processing`: Asset uploaded, transcoding started
- `processing` → `ready`: Transcoding completed
- `processing` → `error`: Transcoding failed
- No recovery from `error` (user must re-upload)

## Data Integrity Constraints

### Referential Integrity

1. **Project → Assets**: `project.assets` keys must match existing `Asset.id`
   - Enforced in application layer (not FK because assets stored in JSON)
   - API validates asset references before saving project

2. **Project → Fonts**: `project.fonts` references must match existing `Font.id`
   - Enforced in application layer
   - API validates font references before saving project

3. **ExportJob → Project**: Must reference valid project
   - Enforced with FK: `ExportJob.projectId` → `Project.id`
   - Cascade delete: Delete project → delete export jobs

4. **ProjectCollaborator → Project**: Must reference valid project
   - Enforced with FK: `ProjectCollaborator.projectId` → `Project.id`
   - Cascade delete: Delete project → delete collaborators

### Data Validation

1. **Project JSON validation**:
   ```typescript
   // Before saving to database
   const projectSchema = z.object({
     id: z.string().uuid(),
     version: z.number().int().positive(),
     seed: z.number().int(),
     width: z.number().int().min(1).max(7680),
     height: z.number().int().min(1).max(7680),
     // ... full schema
   });

   projectSchema.parse(projectData); // Throws if invalid
   ```

2. **Asset validation**:
   - File size: Max 100MB per file
   - Mime type: Must match file extension
   - Dimensions: Validated from file metadata

3. **Export job validation**:
   - Settings: Resolution must be valid preset or custom (max 4K)
   - FPS: Must be 24, 30, 60, or custom (max 120)
   - Format: Must be 'mp4' or 'webm'

## Migration Strategy

### Schema Versioning

Each `Project` has a `version` field. When schema changes, increment version and provide migration function.

```typescript
// packages/core/migrations/index.ts

const migrations: Record<number, (data: any) => any> = {
  1: (data) => {
    // No migration (version 1 is initial)
    return data;
  },
  2: (data) => {
    // Migration from v1 to v2
    // Example: Add default audioMix settings
    return {
      ...data,
      audioMix: {
        lufsTarget: -16,
        limiterEnabled: true,
      },
    };
  },
  // Add future migrations here
};

export function migrateProject(data: any): Project {
  let current = data;
  const targetVersion = getCurrentSchemaVersion();

  while (current.version < targetVersion) {
    current = migrations[current.version + 1](current);
    current.version++;
  }

  return current;
}
```

### Database Migrations

Use Prisma migrations for database schema changes:

```bash
# Create migration
npx prisma migrate dev --name add_export_timeout

# Apply migration to production
npx prisma migrate deploy
```

### Backward Compatibility

- **Reading**: Old projects automatically migrated on load
- **Writing**: Always write current version
- **API**: Version negotiation via Accept header (future)

## Indexes & Performance

### Database Indexes

```prisma
// Already shown in schema above
@@index([ownerId])     // Fast user project lookup
@@index([userId])      // Fast user export jobs lookup
@@index([status])      // Fast job queue queries
@@index([createdAt])   // Time-based queries
```

### Query Patterns

1. **List user projects**:
   ```sql
   SELECT * FROM Project WHERE ownerId = ? ORDER BY updatedAt DESC LIMIT 20;
   ```
   - Uses index on `ownerId`

2. **Get pending export jobs**:
   ```sql
   SELECT * FROM ExportJob WHERE status = 'pending' ORDER BY createdAt ASC LIMIT 10;
   ```
   - Uses composite index on `(status, createdAt)`

3. **Get project with collaborators**:
   ```sql
   SELECT * FROM Project WHERE id = ?;
   SELECT * FROM ProjectCollaborator WHERE projectId = ?;
   ```
   - Uses primary key and foreign key index

### Caching Strategy

1. **Projects**: Cache in Redis with 5-minute TTL
   - Key: `project:{id}`
   - Invalidate on update

2. **Assets**: Cache metadata in Redis, files in CDN
   - Key: `asset:{id}`
   - Invalidate on status change

3. **Fonts**: Cache font files in memory (font registry)
   - Lazy load on first use
   - Never invalidate (immutable)

## Example Data

### Sample Project JSON

```json
{
  "id": "proj-123",
  "version": 1,
  "seed": 42,
  "width": 1920,
  "height": 1080,
  "fps": 30,
  "duration": 5,
  "sampleRate": 48000,
  "background": { "r": 255, "g": 255, "b": 255, "a": 1 },
  "tracks": [
    {
      "id": "track-1",
      "kind": "video",
      "clips": [
        {
          "id": "clip-1",
          "start": 0,
          "end": 5,
          "layer": {
            "kind": "text",
            "text": "Hello World",
            "font": { "id": "font-1" },
            "textStyle": {
              "fontSize": 72,
              "color": { "r": 0, "g": 0, "b": 0, "a": 1 },
              "align": "center",
              "baseline": "middle"
            },
            "transform": {
              "anchor": { "x": 0.5, "y": 0.5 },
              "position": {
                "keyframes": [
                  { "t": 0, "value": { "x": 960, "y": 540 }, "ease": "ease-out" },
                  { "t": 2, "value": { "x": 1200, "y": 540 }, "ease": "ease-in" }
                ]
              },
              "scale": {
                "keyframes": [
                  { "t": 0, "value": { "x": 1, "y": 1 } }
                ]
              },
              "rotation": {
                "keyframes": [
                  { "t": 0, "value": 0 }
                ]
              },
              "opacity": {
                "keyframes": [
                  { "t": 0, "value": 0, "ease": "ease-in" },
                  { "t": 1, "value": 1 },
                  { "t": 4, "value": 1, "ease": "ease-out" },
                  { "t": 5, "value": 0 }
                ]
              }
            },
            "fx": [
              {
                "kind": "dropShadow",
                "offset": { "x": 4, "y": 4 },
                "color": { "r": 0, "g": 0, "b": 0, "a": 0.5 },
                "blur": 8
              }
            ]
          }
        }
      ]
    }
  ],
  "assets": {},
  "fonts": [
    {
      "id": "font-1",
      "family": "Arial",
      "weight": 400,
      "style": "normal"
    }
  ]
}
```

## Revision History

| Date | Author | Changes |
|------|--------|---------|
| 2025-11-14 | Speckit Planning | Initial data model document |
