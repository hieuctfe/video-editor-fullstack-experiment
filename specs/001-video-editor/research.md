# Research: Browser-Based Video Editor with Server-Side Rendering

**Feature**: `001-video-editor` | **Date**: 2025-11-14
**Phase**: 0 (Outline & Research)

## Overview

This document captures research findings and technology decisions for building a full-stack video editor with single-source rendering. The primary technical challenge is creating a rendering abstraction that works identically in both browser (WebGL) and Node.js (headless) environments while maintaining visual parity and deterministic output.

## Critical Technology Decisions

### Decision 1: Single-Source Renderer Architecture

**Decision**: Implement an adapter pattern with shared rendering pipeline

**Rationale**:
- **Problem**: Need to render frames both in browser (preview) and on server (export) with identical output
- **Constraint**: Cannot duplicate rendering logic (maintenance nightmare, parity issues)
- **Solution**: Create a `Renderer` interface with platform-agnostic draw methods, implemented by both WebGL (browser) and Canvas2D (Node) adapters
- **Key insight**: Abstract the rendering commands (draw rect, apply transform, composite layers) from the actual graphics API

**Architecture**:
```typescript
// Shared interface in packages/renderer
interface Renderer {
  beginFrame(t: number): void;
  drawLayer(layer: Layer, t: number): void;  // Uses core.evaluateAt for keyframes
  endFrame(): void;
  snapshot(): Promise<Uint8Array | ImageData>;
}

// Browser adapter (packages/renderer/adapters/webgl)
class WebGLRenderer implements Renderer {
  // Uses PixiJS for GPU-accelerated rendering
}

// Node adapter (packages/renderer/adapters/node)
class NodeRenderer implements Renderer {
  // Uses skia-canvas for CPU rendering
}
```

**Alternatives considered**:
1. **Puppeteer for server rendering**: Launch headless Chrome to render via browser
   - **Rejected**: Heavy resource usage, slower, harder to control memory, less deterministic
2. **Duplicate rendering logic**: Separate implementations for browser/server
   - **Rejected**: Violates single-source constraint, parity bugs inevitable
3. **headless-gl for WebGL on server**: Use WebGL on both browser and Node
   - **Rejected**: Difficult to set up, less portable, complex dependencies (native bindings)

**Trade-offs**:
- **Pro**: Single codebase for all rendering logic, testable in isolation
- **Pro**: Adapters are thin wrappers (~500 LOC each), main logic shared (~5000 LOC)
- **Con**: Some effects may have CPU vs GPU implementation differences (managed via visual regression tests)

### Decision 2: Rendering Technologies

**Decision**: PixiJS for browser, skia-canvas for Node

**Browser (PixiJS 7)**:
- **Rationale**: Mature WebGL 2 wrapper with display object hierarchy, built-in sprite batching, filter system
- **Pros**: Active community, excellent docs, handles most GPU details, performant
- **Cons**: Abstraction layer adds weight (~800KB), but acceptable for editor application

**Node (skia-canvas 1.x)**:
- **Rationale**: Canvas2D-compatible API powered by Skia (Google's 2D graphics engine used in Chrome/Android)
- **Pros**: High-quality output matching browser, fast native performance, no headless browser
- **Cons**: Native dependencies (C++ bindings), requires build tooling, but Docker handles this

**Alternatives considered**:
1. **node-canvas**: Popular Canvas2D library
   - **Rejected**: Cairo-based, lower quality text rendering, less maintained
2. **JSDOM + canvas**: Pure JS rendering
   - **Rejected**: Slow, not production-ready for video frames
3. **Fabric.js**: Canvas library with object model
   - **Rejected**: Not designed for video rendering workloads, no Node support

### Decision 3: Text Rendering

**Decision**: opentype.js for font parsing, native text rendering APIs for rasterization

**Rationale**:
- **Font parsing**: opentype.js parses TTF/OTF files to extract glyph metrics, kerning, hinting
- **Browser**: Use CanvasRenderingContext2D.fillText() or PixiJS Text with webfonts
- **Node**: Use skia-canvas fillText() with loaded font files
- **Consistency**: Same font files, same layout algorithm, platform-native rasterization

**Why not MSDF (Multi-channel Signed Distance Field) fonts**:
- **Complexity**: Requires pre-processing fonts to distance field textures
- **Quality**: Not needed for static text (MSDF benefits dynamic scaling/animation)
- **Timeline**: Add later if performance bottleneck identified

**Font registry design**:
```typescript
// packages/renderer/fonts/FontRegistry.ts
class FontRegistry {
  async loadFont(fontSpec: FontSpec): Promise<void> {
    // Browser: Use FontFace API to load webfont
    // Node: Register font file with skia-canvas
  }

  getFont(id: string): Font | null {
    // Return loaded font for text rendering
  }
}
```

### Decision 4: Effects Pipeline

**Decision**: Pluggable effect operators with GPU (shaders) and CPU (convolution) implementations

**Rationale**:
- **WebGL path**: Custom GLSL fragment shaders for blur, glow, color matrix, chroma key
- **Node path**: CPU convolution filters and color transformations
- **Parity**: Visual regression tests ensure <5% difference (SSIM > 0.95)

**Effect implementations**:

| Effect | WebGL (PixiJS Filter) | Node (skia-canvas) |
|--------|----------------------|-------------------|
| Gaussian Blur | Two-pass separable convolution shader | Manual convolution with gaussian kernel |
| Drop Shadow | Shader with offset + blur | Draw offset with blur filter |
| Color Matrix | 5x4 matrix shader | Per-pixel transformation |
| Glow | Blur + additive blend shader | Blur + composite operation |
| Chroma Key | Distance-based alpha shader | RGB distance calculation |

**Why not WebGL on Node** (via headless-gl):
- **Setup complexity**: Requires EGL, X virtual framebuffer, or OSMesa
- **Portability**: Hard to containerize reliably across platforms
- **Determinism**: GPU drivers vary, harder to guarantee identical output

### Decision 5: Keyframe Engine

**Decision**: Pure TypeScript interpolation library in `packages/core`

**Rationale**:
- **Easing functions**: Built-in ease-in/out/in-out, cubic bezier, linear
- **Interpolation**: Lerp for scalars, component-wise for vectors/colors
- **No animation library**: Don't need GSAP/Anime.js complexity, we control the timeline

**API design**:
```typescript
// packages/core/keyframes/evaluator.ts
function evaluateKeyframes<T>(
  keyframes: Keyframe<T>[],
  t: number,
  interpolate: (a: T, b: T, t: number) => T
): T {
  // Find surrounding keyframes, apply easing, interpolate
}

// Usage in renderer
const position = evaluateKeyframes(
  layer.transform.position.keyframes,
  currentTime,
  lerpVec2
);
```

**Why not use existing animation libraries**:
- **GSAP**: Overkill, designed for DOM animation, licensing (commercial use)
- **Anime.js**: Still tied to DOM/CSS, unnecessary overhead
- **Custom**: ~200 LOC, full control, easily testable

### Decision 6: Video Encoding

**Decision**: FFmpeg 6 via CLI (fluent-ffmpeg wrapper)

**Rationale**:
- **Industry standard**: FFmpeg handles all codecs, formats, filters
- **Flexibility**: Can pipe raw frames (RGBA) or use image sequence
- **Audio mixing**: FFmpeg filter graphs for volume, crossfade, mixing

**Encoding pipelines**:

**Option A: Raw frame pipe** (faster, less I/O):
```bash
ffmpeg -f rawvideo -pix_fmt rgba -s 1920x1080 -r 30 -i pipe:0 \
  -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k output.mp4
```
- Worker renders frame → RGBA buffer → pipe to FFmpeg stdin
- No disk I/O for frames, fastest path

**Option B: PNG sequence** (simpler, more debuggable):
```bash
ffmpeg -framerate 30 -i /tmp/frames/frame-%06d.png \
  -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p output.mp4
```
- Worker renders frame → PNG file → FFmpeg reads directory
- Easier debugging (can inspect frames), but slower (disk I/O)

**Decision**: Implement both, default to raw pipe for production, PNG for debugging

**Audio mixing approach**:
```bash
# Generate audio filter graph from timeline
ffmpeg \
  -i audio1.mp3 -i audio2.mp3 \
  -filter_complex "[0:a]atrim=0:5,volume=0.8[a1];[1:a]atrim=5:10[a2];[a1][a2]concat=n=2:v=0:a=1[out]" \
  -map "[out]" audio_mix.aac
```
- Dynamically build filter graph from timeline audio tracks
- Supports trim, volume curves, crossfades, final limiter

### Decision 7: State Management (Frontend)

**Decision**: Zustand for editor state, React Query for server state

**Rationale**:
- **Zustand**: Lightweight (1KB), no boilerplate, built-in undo/redo middleware, easy to test
- **React Query**: Server state caching, optimistic updates, auto-refetch, simple API

**Why not Redux**:
- **Boilerplate**: Requires actions, reducers, selectors for every operation
- **Complexity**: Overkill for a single-app editor (not a multi-team product)
- **Modern alternatives**: Zustand provides same capabilities with 90% less code

**Why not Jotai/Recoil**:
- **Atomic state**: More complexity than needed, better for distributed state
- **Zustand is simpler**: Single store with slices is easier to reason about

**Store structure**:
```typescript
// apps/web/stores/editor.ts
interface EditorStore {
  project: Project;
  selectedLayer: string | null;
  playhead: number;

  actions: {
    addLayer: (layer: Layer) => void;
    setKeyframe: (layerId: string, property: string, value: any) => void;
    undo: () => void;
    redo: () => void;
  };
}
```

### Decision 8: API Architecture

**Decision**: NestJS with modular structure, Prisma ORM, OpenAPI auto-generation

**Rationale**:
- **NestJS**: TypeScript-native, dependency injection, decorators for routes/validation, built-in testing
- **Prisma**: Type-safe ORM, excellent migration system, auto-generated client
- **OpenAPI**: Swagger decorators auto-generate API docs

**Why not Express**:
- **Structure**: NestJS enforces modularity, Express is too flexible (leads to messy code)
- **TypeScript**: NestJS designed for TS, Express is JS-first with TS added later
- **Testing**: NestJS has built-in test utilities and DI for mocking

**Why not tRPC**:
- **OpenAPI**: Need standard REST API for non-TypeScript clients (future mobile apps)
- **Flexibility**: REST is more widely understood and tooled

**Module structure**:
```typescript
// apps/api/src/modules/projects/projects.controller.ts
@Controller('projects')
export class ProjectsController {
  @Get(':id')
  @ApiOperation({ summary: 'Get project by ID' })
  async getProject(@Param('id') id: string) {
    // Returns Project entity
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  async createProject(@Body() dto: CreateProjectDto) {
    // Create and return project
  }
}
```

### Decision 9: Job Queue

**Decision**: BullMQ with Redis

**Rationale**:
- **BullMQ**: Modern Bull rewrite, TypeScript-first, better performance, active development
- **Redis**: Reliable, fast, built-in persistence, easy to scale horizontally
- **Features**: Job prioritization, retries, progress tracking, delayed jobs

**Why not Bull** (original):
- **Maintenance**: BullMQ is the successor, better maintained
- **Performance**: BullMQ is faster and more efficient

**Why not RabbitMQ/Kafka**:
- **Complexity**: Overkill for job queue use case
- **Infrastructure**: Requires additional setup, Redis is simpler

**Job structure**:
```typescript
// apps/worker/processors/export.processor.ts
@Processor('export')
export class ExportProcessor {
  @Process('render-video')
  async handleExport(job: Job<ExportJobData>) {
    // 1. Load project and assets
    // 2. Initialize Node renderer
    // 3. Render frames (update progress)
    // 4. Pipe to FFmpeg
    // 5. Upload to S3
    // 6. Update job status
  }
}
```

### Decision 10: Storage Strategy

**Decision**: S3-compatible object storage with signed URLs

**Rationale**:
- **S3 API**: Industry standard, many providers (AWS, MinIO, Cloudflare R2, DigitalOcean Spaces)
- **Signed URLs**: Pre-signed URLs for uploads/downloads, no public access, time-limited
- **Scalability**: Object storage scales better than filesystem for media files

**Why not local filesystem**:
- **Scalability**: Hard to scale horizontally, requires shared filesystem (NFS, etc.)
- **Backup**: Object storage has built-in redundancy
- **Dev/prod parity**: Use MinIO locally, S3 in production (same API)

**Signed URL flow**:
```typescript
// Client requests upload URL
POST /api/assets/upload-url
{
  "filename": "video.mp4",
  "contentType": "video/mp4",
  "size": 52428800
}

// Server generates signed URL
{
  "uploadUrl": "https://s3.../signed-put-url",
  "assetId": "asset-123",
  "expiresAt": "2025-11-14T12:00:00Z"
}

// Client uploads directly to S3
PUT https://s3.../signed-put-url
[binary data]

// Server creates asset metadata
POST /api/assets/asset-123/complete
```

### Decision 11: Deterministic Rendering

**Decision**: Seeded RNG, explicit ordering, version-locked codecs

**Rationale**:
- **Seed value**: Store with each project, use for any procedural/random effects
- **Ordering**: Always process layers/keyframes in defined order (array index)
- **Codecs**: Lock FFmpeg version in Docker image, same settings always produce same output

**Sources of non-determinism to control**:
1. **Random numbers**: Use seeded PRNG (Math.random() seeded with seed value)
2. **Float precision**: Use fixed precision for comparisons
3. **Async operations**: Ensure sequential rendering (no parallel frame rendering)
4. **Timestamps**: Never use `Date.now()` in rendering logic
5. **Object iteration**: Use arrays with indices, not object keys

**Testing determinism**:
```typescript
// tests/integration/renderer-parity/determinism.test.ts
test('same project produces identical output', async () => {
  const project = loadProject('sample.json');

  const output1 = await renderExport(project);
  const output2 = await renderExport(project);

  expect(checksum(output1)).toBe(checksum(output2));
});
```

### Decision 12: Performance Optimization Strategies

**Decision**: Incremental optimizations based on profiling

**Initial strategies**:
1. **Renderer**:
   - Object pooling for frequently allocated objects (vectors, matrices)
   - Texture atlasing for small images
   - Dirty flagging (only re-render when properties change)
   - OffscreenCanvas for preview rendering (Web Workers)

2. **Timeline**:
   - Virtual scrolling for large layer lists
   - Debounced scrubbing (coalesce rapid position changes)
   - Thumbnail caching (LRU cache with IndexedDB)

3. **Export**:
   - Multi-threaded FFmpeg encoding (use all CPU cores)
   - Frame batching (render multiple frames before encoding)
   - Resource pools (reuse Node renderer instances)

**Why not premature optimization**:
- **Measure first**: Profile before optimizing, avoid guesswork
- **Low-hanging fruit**: Start with renderer parity, get it working, then optimize
- **Success criteria**: SC-002 (60s for 10s video) and SC-003 (15fps preview) are achievable without heroics

### Decision 13: Testing Strategy

**Decision**: Multi-layer testing pyramid

**Test types**:

1. **Unit tests** (Vitest for packages, Jest for apps):
   - Keyframe interpolation, easing functions
   - Transform matrix calculations
   - Effect parameter validation
   - Schema validation (Zod)

2. **Integration tests** (Supertest for API, custom for renderer):
   - API endpoints (CRUD operations, auth flows)
   - Renderer parity (browser vs Node output comparison)
   - FFmpeg encoding (roundtrip encode/decode)

3. **Visual regression** (Pixelmatch):
   - Render same scene with both adapters
   - Compare output images pixel-by-pixel
   - Fail if SSIM < 0.95

4. **E2E tests** (Playwright):
   - Full user flows: create project → add layer → animate → export
   - Test critical paths only (not exhaustive)

**Test coverage goals**:
- Core packages: >90% coverage
- Renderer: >85% coverage + visual tests
- API: >80% coverage
- E2E: Cover P1 user stories (3 critical flows)

**Why not Cypress**:
- **Playwright**: Faster, better multi-browser support, native TypeScript

## Technology Stack Summary

| Layer | Technology | Rationale |
|-------|-----------|-----------|
| **Language** | TypeScript 5.3 | Type safety, tooling, monorepo support |
| **Package Manager** | pnpm 8 | Faster, disk-efficient, strict resolution |
| **Frontend Framework** | Next.js 14 (App Router) | SSR, routing, optimized builds |
| **UI Library** | React 18 | Ecosystem, component model, concurrent features |
| **State Management** | Zustand + React Query | Lightweight, simple, server state separation |
| **Styling** | Tailwind CSS | Utility-first, fast iteration, small bundle |
| **Rendering (Browser)** | PixiJS 7 | WebGL 2, mature, performant |
| **Rendering (Node)** | skia-canvas | High-quality, Canvas2D-compatible, native speed |
| **Backend Framework** | NestJS 10 | Modular, DI, TypeScript-native, scalable |
| **ORM** | Prisma 5 | Type-safe, migrations, excellent DX |
| **Database** | PostgreSQL 15 | ACID, JSON support, mature, reliable |
| **Job Queue** | BullMQ 4 + Redis 7 | Modern, TypeScript, reliable, scalable |
| **Object Storage** | S3-compatible | Industry standard, scalable, flexible |
| **Video Encoding** | FFmpeg 6 | Industry standard, all codecs, flexible |
| **Font Parsing** | opentype.js | TTF/OTF support, glyph metrics, kerning |
| **Schema Validation** | Zod | TypeScript-first, composable, runtime safety |
| **Testing (Unit)** | Vitest | Fast, Vite-based, ESM support |
| **Testing (E2E)** | Playwright | Multi-browser, fast, stable |
| **Testing (Visual)** | Pixelmatch | Pixel diff, SSIM, deterministic |
| **Containerization** | Docker + Docker Compose | Dev/prod parity, dependency isolation |

## Open Questions & Future Research

### 1. Hardware Acceleration on Server
**Question**: Can we use GPU on server for faster export?
**Current**: CPU rendering with skia-canvas
**Future**: Investigate headless Vulkan or OpenGL ES for GPU rendering
**Timeline**: Phase 2 (after MVP)

### 2. MSDF Text Rendering
**Question**: Is MSDF needed for text quality/performance?
**Current**: Native text rasterization (good enough for static text)
**Future**: Benchmark large text layers, consider MSDF if bottleneck
**Timeline**: Phase 3 (optimization)

### 3. WebCodecs API
**Question**: Can we use browser's native video encoding (WebCodecs) instead of server export?
**Current**: Server-side FFmpeg (works everywhere)
**Future**: Experimental WebCodecs for in-browser export (Chrome/Edge only)
**Timeline**: Phase 3 (nice-to-have)

### 4. WASM for Core Logic
**Question**: Would WASM improve performance for keyframe evaluation, effects?
**Current**: TypeScript (fast enough for JS JIT)
**Future**: Rewrite hot paths in Rust → WASM if profiling shows bottleneck
**Timeline**: Phase 4 (only if needed)

## References

- [PixiJS Documentation](https://pixijs.com/guides)
- [skia-canvas API](https://github.com/samizdatco/skia-canvas)
- [BullMQ Guide](https://docs.bullmq.io/)
- [Prisma Best Practices](https://www.prisma.io/docs/guides)
- [FFmpeg Encoding Guide](https://trac.ffmpeg.org/wiki/Encode/H.264)
- [opentype.js](https://opentype.js.org/)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Zustand Documentation](https://docs.pmnd.rs/zustand)
- [WebGL Shader Reference](https://www.khronos.org/opengl/wiki/Core_Language_(GLSL))

## Revision History

| Date | Author | Changes |
|------|--------|---------|
| 2025-11-14 | Speckit Planning | Initial research document |
