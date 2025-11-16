# Quickstart Guide: Video Editor

**Feature**: `001-video-editor` | **Date**: 2025-11-14
**For**: Developers setting up local development environment

## Prerequisites

- **Node.js**: 20 LTS or higher ([Download](https://nodejs.org/))
- **pnpm**: 8.x (`npm install -g pnpm`)
- **Docker Desktop**: For local services ([Download](https://www.docker.com/products/docker-desktop))
- **Git**: For version control
- **FFmpeg**: For local video encoding (optional, included in Docker)

### Verify Prerequisites

```bash
node --version    # Should be >= 20.0.0
pnpm --version    # Should be >= 8.0.0
docker --version  # Should be >= 24.0.0
```

## Quick Setup (5 minutes)

### 1. Clone and Install

```bash
# Navigate to project root
cd /Users/al03161224/Desktop/work/video-render-testing

# Install all dependencies (monorepo)
pnpm install

# Bootstrap packages (build shared packages)
pnpm build:packages
```

This installs dependencies for all packages and apps in the monorepo.

### 2. Start Infrastructure Services

Start PostgreSQL, Redis, and MinIO (S3-compatible storage):

```bash
cd infra/docker
docker compose up -d

# Verify services are running
docker compose ps
```

Expected output:
```
NAME                STATUS      PORTS
postgres            running     0.0.0.0:5432->5432/tcp
redis               running     0.0.0.0:6379->6379/tcp
minio               running     0.0.0.0:9000->9000/tcp, 0.0.0.0:9001->9001/tcp
```

### 3. Initialize Database

```bash
# Run Prisma migrations
cd ../../apps/api
npx prisma migrate dev

# Seed database with sample data (optional)
pnpm run seed
```

### 4. Start Development Servers

Open three terminal windows:

**Terminal 1: API Server**
```bash
cd apps/api
pnpm dev
```
API runs at: http://localhost:3000

**Terminal 2: Worker**
```bash
cd apps/worker
pnpm dev
```
Worker connects to BullMQ on Redis

**Terminal 3: Web App**
```bash
cd apps/web
pnpm dev
```
Web app runs at: http://localhost:3001

### 5. Access the Application

1. Open browser: http://localhost:3001
2. Sign up for an account
3. Create a new project
4. Start editing!

## Project Structure

```
video-render-testing/
├── apps/
│   ├── web/         # Next.js editor (port 3001)
│   ├── api/         # NestJS API (port 3000)
│   └── worker/      # BullMQ export worker
├── packages/
│   ├── core/        # Domain logic (schema, keyframes)
│   ├── renderer/    # Single-source renderer
│   ├── shaders/     # GLSL shaders
│   ├── ui-kit/      # React components
│   └── ffmpeg/      # FFmpeg wrapper
├── infra/
│   ├── docker/      # Docker Compose setup
│   ├── prisma/      # Database schema
│   └── scripts/     # Utility scripts
└── tests/
    └── integration/ # Cross-package tests
```

## Common Commands

### Development

```bash
# Install dependencies for all packages
pnpm install

# Build shared packages
pnpm build:packages

# Run tests (all packages)
pnpm test

# Run tests in watch mode
pnpm test:watch

# Type checking
pnpm typecheck

# Linting
pnpm lint

# Format code
pnpm format
```

### Database

```bash
# Create a new migration
cd apps/api
npx prisma migrate dev --name <migration_name>

# Apply migrations to production
npx prisma migrate deploy

# Open Prisma Studio (database GUI)
npx prisma studio

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Docker Services

```bash
# Start all services
cd infra/docker
docker compose up -d

# Stop all services
docker compose down

# View logs
docker compose logs -f

# Restart a service
docker compose restart postgres
```

### Building for Production

```bash
# Build all packages
pnpm build

# Build specific app
cd apps/web
pnpm build

# Build Docker images
docker build -f infra/docker/Dockerfile.api -t video-editor-api .
docker build -f infra/docker/Dockerfile.worker -t video-editor-worker .
docker build -f infra/docker/Dockerfile.web -t video-editor-web .
```

## Development Workflow

### 1. Create a Feature Branch

```bash
git checkout -b feature/my-feature
```

### 2. Make Changes

Edit files in relevant packages/apps. Changes to shared packages (e.g., `packages/core`) require rebuilding:

```bash
cd packages/core
pnpm build
```

Or use watch mode:

```bash
cd packages/core
pnpm dev  # Rebuilds on file changes
```

### 3. Run Tests

```bash
# Unit tests (fast)
pnpm test

# Integration tests (slower)
pnpm test:integration

# E2E tests (slowest, requires running services)
cd apps/web
pnpm test:e2e
```

### 4. Commit and Push

```bash
git add .
git commit -m "feat: add new feature"
git push origin feature/my-feature
```

## Testing

### Unit Tests

```bash
# Run all unit tests
pnpm test

# Run tests for specific package
cd packages/renderer
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage
```

### Integration Tests

```bash
# Run API integration tests
cd apps/api
pnpm test:integration

# Run renderer parity tests (browser vs Node)
cd tests/integration/renderer-parity
pnpm test
```

### E2E Tests

```bash
# Start all services first (API, Worker, Web)
cd apps/web
pnpm test:e2e

# Run in headed mode (see browser)
pnpm test:e2e --headed

# Run specific test
pnpm test:e2e tests/e2e/export.spec.ts
```

### Visual Regression Tests

```bash
# Run renderer parity tests with visual comparison
cd tests/integration/renderer-parity
pnpm test:visual

# Update baseline images (after intentional changes)
pnpm test:visual --update-snapshots
```

## Debugging

### API Debugging

1. Add breakpoints in VS Code
2. Press F5 or use "Debug API" launch configuration
3. API runs on port 9229 (debugger attached)

### Web App Debugging

1. Open browser DevTools (F12)
2. Use React DevTools extension
3. Check Network tab for API requests
4. Use Zustand DevTools for state inspection

### Worker Debugging

```bash
# Enable debug logs
cd apps/worker
DEBUG=bullmq:* pnpm dev

# View job queue in BullBoard (optional UI)
# Add to apps/worker/src/main.ts:
import { createBullBoard } from '@bull-board/api'
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter'
import { ExpressAdapter } from '@bull-board/express'

// Visit http://localhost:3002/admin/queues
```

### Database Debugging

```bash
# Open Prisma Studio
cd apps/api
npx prisma studio

# View raw SQL queries
# Edit apps/api/.env:
DATABASE_URL="postgresql://...?log=query"

# Use pgAdmin or TablePlus for advanced queries
```

## Environment Variables

### API (.env)

```bash
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/video_editor"

# Redis
REDIS_URL="redis://localhost:6379"

# S3 Storage
S3_ENDPOINT="http://localhost:9000"
S3_ACCESS_KEY="minioadmin"
S3_SECRET_KEY="minioadmin"
S3_BUCKET="video-editor-assets"
S3_REGION="us-east-1"

# JWT
JWT_SECRET="your-secret-key-change-in-production"
JWT_EXPIRES_IN="7d"

# Server
PORT=3000
NODE_ENV="development"
```

### Web (.env.local)

```bash
# API endpoint
NEXT_PUBLIC_API_URL="http://localhost:3000/api"

# Environment
NEXT_PUBLIC_ENV="development"
```

### Worker (.env)

```bash
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/video_editor"

# Redis
REDIS_URL="redis://localhost:6379"

# S3 Storage
S3_ENDPOINT="http://localhost:9000"
S3_ACCESS_KEY="minioadmin"
S3_SECRET_KEY="minioadmin"
S3_BUCKET="video-editor-exports"
S3_REGION="us-east-1"

# Worker
WORKER_CONCURRENCY=2
WORKER_TIMEOUT=7200000  # 2 hours in ms
```

## Troubleshooting

### "pnpm install" fails

**Problem**: Dependency installation errors

**Solution**:
```bash
# Clear pnpm cache
pnpm store prune

# Remove node_modules and lock file
rm -rf node_modules pnpm-lock.yaml

# Reinstall
pnpm install
```

### Docker services won't start

**Problem**: Port already in use

**Solution**:
```bash
# Check what's using the port
lsof -i :5432  # PostgreSQL
lsof -i :6379  # Redis
lsof -i :9000  # MinIO

# Kill the process or change ports in docker-compose.yml
```

### Database migration fails

**Problem**: Migration conflicts

**Solution**:
```bash
# Reset database (WARNING: deletes data)
cd apps/api
npx prisma migrate reset

# Or manually fix:
npx prisma db push --skip-generate
```

### API returns 502/504

**Problem**: API not starting or crashing

**Solution**:
```bash
# Check API logs
cd apps/api
pnpm dev

# Check database connection
psql -h localhost -U postgres -d video_editor

# Verify environment variables
cat .env
```

### Export jobs hang/fail

**Problem**: Worker not processing jobs

**Solution**:
```bash
# Check worker logs
cd apps/worker
pnpm dev

# Verify Redis connection
redis-cli ping

# Check job queue
redis-cli
> KEYS bull:*
> HGETALL bull:export:1

# Retry failed jobs in BullBoard UI
```

### Renderer parity tests fail

**Problem**: Visual differences between browser and Node

**Solution**:
```bash
# Generate reference images
cd tests/integration/renderer-parity
pnpm test:visual --update-snapshots

# View diff images in tests/integration/renderer-parity/__diffs__/

# If acceptable difference, update thresholds in test config
```

## Next Steps

1. **Read the spec**: [spec.md](./spec.md)
2. **Understand the architecture**: [plan.md](./plan.md)
3. **Review research decisions**: [research.md](./research.md)
4. **Explore data model**: [data-model.md](./data-model.md)
5. **Check API contracts**: [contracts/openapi.yaml](./contracts/openapi.yaml)

## Learning Resources

### Technology Documentation

- **TypeScript**: https://www.typescriptlang.org/docs/
- **Next.js**: https://nextjs.org/docs
- **NestJS**: https://docs.nestjs.com/
- **Prisma**: https://www.prisma.io/docs
- **PixiJS**: https://pixijs.com/guides
- **BullMQ**: https://docs.bullmq.io/

### Project-Specific Patterns

- **Renderer abstraction**: See `packages/renderer/README.md`
- **Keyframe evaluation**: See `packages/core/keyframes/README.md`
- **Effect pipeline**: See `packages/renderer/effects/README.md`
- **State management**: See `apps/web/stores/README.md`

## Getting Help

- **Documentation**: Check `/specs/001-video-editor/*.md`
- **Code comments**: Extensive inline documentation
- **Issues**: GitHub Issues for bugs/features
- **Team chat**: Slack #video-editor channel

## Recommended VS Code Extensions

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "prisma.prisma",
    "bradlc.vscode-tailwindcss",
    "ms-playwright.playwright",
    "orta.vscode-jest"
  ]
}
```

Install all with: `code --install-extension <extension-id>`

## Performance Tips

1. **Use pnpm instead of npm/yarn**: Faster installs, better workspace support
2. **Enable TypeScript watch mode**: Faster rebuilds during development
3. **Use Docker volumes**: Cache node_modules in Docker for faster builds
4. **Parallel test execution**: Run tests in parallel with `--max-workers=4`
5. **Incremental builds**: Only rebuild changed packages with `pnpm build --filter=@video-editor/core`

## Security Notes

- **Never commit `.env` files**: They contain secrets
- **Use different secrets for prod**: Change JWT_SECRET, database passwords
- **Rotate S3 credentials**: Don't use default MinIO credentials in production
- **Enable HTTPS in production**: Use reverse proxy (Nginx, Caddy)
- **Set CORS properly**: Configure allowed origins in API

## Deployment

See [deployment.md](../../../docs/deployment.md) for production deployment guide.

Quick summary:
1. Build Docker images
2. Push to container registry
3. Deploy to Kubernetes or cloud platform
4. Configure environment variables
5. Run migrations
6. Monitor with logging/metrics

## Revision History

| Date | Author | Changes |
|------|--------|---------|
| 2025-11-14 | Speckit Planning | Initial quickstart guide |
