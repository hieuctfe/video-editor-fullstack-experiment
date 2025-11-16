# Implementation Plan: Browser-Based Video Editor with Server-Side Rendering

**Branch**: `001-video-editor` | **Date**: 2025-11-14 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-video-editor/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Build a full-stack video editor enabling browser-based composition with WYSIWYG preview and server-side rendering for video export. The critical architectural requirement is a **single-source renderer**: the same rendering code must execute both in the browser (for interactive preview) and on the server (for deterministic export to MP4/WebM). The system supports multi-layer composition, **effect-based animation presets** (fade, slide, scale, typewriter, etc.), text with custom fonts, visual effects, and audio mixing. Animation effects provide a more intuitive UX compared to manual keyframe manipulation, using GSAP for cross-platform compatibility and maintainability. Projects are persisted with full state preservation, and users authenticate to manage access and queue export jobs.

Technical approach: TypeScript monorepo with shared rendering package, Next.js frontend, NestJS API, BullMQ worker for export, Prisma/PostgreSQL for persistence, S3-compatible storage for assets, GSAP for animation effects, and FFmpeg for video encoding.

## Technical Context

**Language/Version**: TypeScript 5.3+, Node.js 20 LTS
**Primary Dependencies**:
- **Frontend**: Next.js 14 (App Router), React 18, Zustand (state), PixiJS 7 (WebGL rendering), React Query (data fetching), Tailwind CSS, GSAP 3 (animation effects)
- **Backend API**: NestJS 10, Prisma 5, Passport JWT (auth), class-validator
- **Worker**: BullMQ 4, Redis 7 (queue), FFmpeg 6 (encoding), skia-canvas (Node rendering), GSAP 3 (server-side animation)
- **Shared Packages**: Zod (schema validation), opentype.js (font parsing), GSAP 3 (cross-platform animation library)

**Storage**:
- **Database**: PostgreSQL 15 (projects, users, export jobs, assets metadata, fonts)
- **Object Storage**: S3-compatible (MinIO for dev, AWS S3 for production) for assets and export outputs
- **Cache/Queue**: Redis 7 for BullMQ job queue and optional caching

**Testing**:
- **Unit**: Vitest (packages), Jest (apps)
- **Integration**: Supertest (API), Playwright (E2E)
- **Visual Regression**: Pixelmatch (frame comparison for renderer parity)

**Target Platform**:
- **Browser**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+ (WebGL 2 required)
- **Server**: Linux (Ubuntu 22.04 LTS) for production, Docker containers for development

**Project Type**: Monorepo with multiple applications (web + api + worker) and shared packages

**Performance Goals**:
- Preview rendering: ≥15fps for 10 layers + 3 effects
- Export throughput: 1080p@30fps (10s video, 5 layers) in <60s
- API response: <200ms p95 for project CRUD
- Asset upload: <5s for 50MB file on 100Mbps connection
- Timeline scrubbing: <50ms frame update latency

**Constraints**:
- **Determinism**: Same project JSON + seed → identical export (99% consistency)
- **Single-source rendering**: Zero logic duplication between browser/server renderers
- **Visual parity**: ≥95% SSIM between preview and export
- **Concurrent exports**: Support ≥100 simultaneous jobs without per-job degradation
- **Memory**: Worker process <2GB per export job (1080p baseline)
- **Storage**: S3 signed URLs for all asset access (no direct public URLs)

**Scale/Scope**:
- **Users**: 1,000 concurrent editors, 10,000 total users
- **Projects**: 50 layers, 1,000 keyframes (generated from animation effects), 30-minute timeline per project
- **Animation Effects**: Support 20+ preset effects (10 transform effects, 10 text-specific effects)
- **Assets**: 10GB total per project, 100MB per file
- **Export queue**: 100 concurrent jobs, 1,000 jobs/hour throughput

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

**Status**: Constitution file is a template. Since no project-specific constitution exists, applying general software engineering best practices as gates:

### Gate 1: Single Responsibility ✅
**Check**: Each package/app has a clear, single purpose
**Evidence**:
- `packages/core`: Pure domain logic (schema, keyframes, easing)
- `packages/renderer`: Single-source rendering abstraction
- `apps/web`: User interface only
- `apps/api`: HTTP API and auth only
- `apps/worker`: Background job processing only
**Status**: PASS - Clear separation of concerns

### Gate 2: Testability ✅
**Check**: All core logic independently testable
**Evidence**:
- Renderer has unit tests for both browser/node adapters with visual regression
- Core keyframe engine tests without UI or backend
- API integration tests with supertest
- E2E tests for critical user flows
**Status**: PASS - Comprehensive test strategy

### Gate 3: No Duplication ✅
**Check**: Single source of truth for rendering logic
**Evidence**:
- Rendering pipeline in `packages/renderer` consumed by both web and worker
- Schema in `packages/core` shared across all applications
- Transform/keyframe evaluation logic unified
**Status**: PASS - Architecture enforces single source

### Gate 4: Performance Budget 🔍
**Check**: Resource constraints documented and measurable
**Evidence**: Success criteria define measurable performance targets (see spec.md SC-002, SC-003, SC-010)
**Status**: PASS - Performance goals explicit and testable

### Gate 5: Security by Default ✅
**Check**: Auth and access control from day one
**Evidence**:
- JWT authentication required (FR-020)
- RBAC for projects (FR-021)
- Signed URLs for all assets (FR-022)
- No public asset access
**Status**: PASS - Security integral to design

**Overall Gate Status**: ✅ PASS - Proceed to Phase 0

## Project Structure

### Documentation (this feature)

```text
specs/001-video-editor/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
│   ├── openapi.yaml    # REST API specification
│   └── renderer.ts     # Renderer interface contract
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
# Monorepo structure (pnpm workspaces)
packages/
├── core/                      # Pure TypeScript domain logic
│   ├── src/
│   │   ├── schema/           # Project, Track, Clip, Layer, Transform, Keyframe, AnimationEffect types
│   │   ├── keyframes/        # Keyframe evaluation, interpolation, easing (used internally by effects)
│   │   ├── animations/       # Animation effect presets (fade, slide, scale, typewriter, etc.)
│   │   ├── effects/          # Visual effect type definitions and parameter schemas (blur, shadow, etc.)
│   │   ├── color/            # Color utilities and conversions
│   │   ├── timing/           # Timeline calculations, frame timing
│   │   └── validation/       # Zod schemas for all entities
│   └── tests/
│       └── unit/             # Keyframe interpolation, easing, animation effect compilation
│
├── renderer/                  # Single-source rendering engine
│   ├── src/
│   │   ├── Renderer.ts       # Core interface (beginFrame, drawLayer, endFrame, snapshot)
│   │   ├── adapters/
│   │   │   ├── webgl/        # PixiJS browser adapter
│   │   │   └── node/         # skia-canvas server adapter
│   │   ├── pipeline/         # Shared draw logic (transform application, compositing)
│   │   ├── effects/          # Unified effect operators (blur, shadow, glow, etc.)
│   │   ├── text/             # Text layout and rasterization (opentype.js)
│   │   └── fonts/            # Font registry and loading
│   └── tests/
│       ├── unit/             # Individual effect operators, transform math
│       ├── integration/      # Browser vs Node parity tests
│       └── fixtures/         # Reference images for visual regression
│
├── shaders/                   # GLSL fragment shaders for WebGL path
│   ├── src/
│   │   ├── blur.frag
│   │   ├── colorMatrix.frag
│   │   ├── glow.frag
│   │   └── chromaKey.frag
│   └── tests/
│       └── visual/           # Shader output snapshots
│
├── ui-kit/                    # Reusable React components
│   ├── src/
│   │   ├── panels/           # LayersPanel, InspectorPanel, AssetsPanel, TimelinePanel
│   │   ├── controls/         # Button, Slider, ColorPicker, FontSelector
│   │   ├── effects/          # EffectLibraryPanel, EffectConfigurator, EasingSelector
│   │   ├── curves/           # BezierCurveEditor for custom easing curves
│   │   └── icons/            # SVG icons
│   └── tests/
│       └── component/        # React Testing Library tests
│
└── ffmpeg/                    # FFmpeg CLI wrapper
    ├── src/
    │   ├── encoder.ts        # Video encoding (MP4, WebM)
    │   ├── audio.ts          # Audio mixing and filter graphs
    │   └── probe.ts          # Asset metadata extraction
    └── tests/
        └── integration/      # Encode/decode roundtrip tests

apps/
├── web/                       # Next.js editor application
│   ├── app/                  # App Router pages
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── signup/
│   │   ├── projects/         # Project list and management
│   │   └── editor/[id]/      # Main editor interface
│   ├── components/           # App-specific components
│   │   ├── canvas/           # Preview canvas (uses renderer browser adapter)
│   │   ├── timeline/         # Timeline UI with scrubbing
│   │   ├── inspector/        # Property inspector with animation effects
│   │   ├── effects/          # Animation effect library browser and configurator
│   │   └── export/           # Export dialog
│   ├── stores/               # Zustand stores (editor state, undo/redo)
│   ├── services/             # API client (React Query)
│   └── tests/
│       └── e2e/              # Playwright end-to-end tests
│
├── api/                       # NestJS REST API
│   ├── src/
│   │   ├── modules/
│   │   │   ├── auth/         # JWT authentication, guards
│   │   │   ├── users/        # User CRUD
│   │   │   ├── projects/     # Project CRUD, collaboration
│   │   │   ├── assets/       # Asset upload (signed URLs), metadata
│   │   │   ├── fonts/        # Font upload, registry
│   │   │   └── jobs/         # Export job enqueue, status polling
│   │   ├── prisma/           # Prisma client, migrations
│   │   └── config/           # Environment config, validation
│   └── tests/
│       ├── integration/      # Supertest API tests
│       └── e2e/              # Full API flow tests
│
└── worker/                    # BullMQ export worker
    ├── src/
    │   ├── processors/
    │   │   └── export.processor.ts  # Render frames, encode video, upload
    │   ├── render/           # Node renderer initialization
    │   ├── audio/            # Audio mixing via FFmpeg
    │   └── storage/          # S3 upload helpers
    └── tests/
        └── integration/      # Full export job tests with real rendering

infra/
├── docker/
│   ├── Dockerfile.api        # API container (Node.js, Prisma)
│   ├── Dockerfile.worker     # Worker container (Node.js, FFmpeg, skia-canvas)
│   ├── Dockerfile.web        # Web container (Next.js)
│   └── docker-compose.yml    # Local dev stack (Postgres, Redis, MinIO, API, Worker, Web)
├── prisma/
│   ├── schema.prisma         # Database schema (User, Project, Asset, ExportJob, Font)
│   └── migrations/           # Versioned migrations
└── scripts/
    ├── seed.ts               # Create sample project with animation
    ├── index-fonts.ts        # Scan and index font files
    └── smoke-test.ts         # Render + export smoke test

tests/
└── integration/
    └── renderer-parity/      # Cross-adapter visual regression tests
```

**Structure Decision**: Monorepo with pnpm workspaces. Chosen to maximize code sharing (core logic, renderer, UI components) while maintaining clear boundaries between frontend/backend/worker. Each `package/*` is independently testable and publishable. Each `app/*` is independently deployable. This structure enforces the single-source renderer constraint: both `apps/web` and `apps/worker` import from `packages/renderer` with zero duplication.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

**No violations** - All gates passed. Structure aligns with single-responsibility, testability, and no-duplication principles.
