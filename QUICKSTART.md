# Video Editor - Quick Start Guide

## 🚀 Prerequisites

- **Node.js 20 LTS** or higher
- **pnpm 8.0** or higher
- **FFmpeg** (for video export)

```bash
# Install on macOS
brew install node pnpm ffmpeg

# Install on Linux (Ubuntu/Debian)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
sudo npm install -g pnpm
sudo apt-get install ffmpeg
```

## 📦 Setup Steps

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Build Shared Packages

```bash
pnpm build:packages
```

This builds:
- `@video-editor/core` - Schema, validation, animation compiler
- `@video-editor/renderer` - Canvas rendering engine
- `@video-editor/shaders` - GLSL shaders
- `@video-editor/ffmpeg` - FFmpeg wrapper
- `@video-editor/ui-kit` - Reusable React components

### 3. Set up Database

```bash
# Generate Prisma client and run migrations
cd infra/prisma
npx prisma migrate dev
npx prisma generate
cd ../..
```

### 4. Start API Server

```bash
cd apps/api
pnpm dev
```

API starts on `http://localhost:3000`

### 5. Start Web Application (new terminal)

```bash
cd apps/web
pnpm dev
```

Web app starts on `http://localhost:3001`

## 🎬 Using the Editor

### Creating Your First Project

1. **Open** `http://localhost:3001/projects`
2. **Click** "Create New Project"
3. **Configure** settings:
   - Width: 1920px, Height: 1080px (1080p)
   - Framerate: 30fps
   - Duration: 5000ms (5 seconds)
4. **Click** "Create" to enter editor

### Adding and Editing Layers

1. **Add Layer**: Click "+" button in Layers panel
   - Shape Layer (rectangle/ellipse with fill color)
   - Text Layer (editable text with fonts)
   - Image/Video (placeholder for now)

2. **Select Layer**: Click layer in Layers panel

3. **Properties Tab** (Inspector):
   - Position: X, Y (canvas center = 0,0)
   - Scale: X, Y (1.0 = 100%)
   - Rotation: -180° to 180°
   - Anchor: 9 presets or custom X, Y
   - Opacity: 0.0 to 1.0

4. **Layer Actions**:
   - **Delete**: Press `Delete` key or click trash icon
   - **Duplicate**: Press `Ctrl/Cmd+D` or click copy icon
   - **Reorder**: Drag layer up/down in panel
   - **Visibility**: Click eye icon
   - **Lock**: Click lock icon

### Animation Effects System 🎨

1. **Select layer** you want to animate

2. **Click "Animations" tab** in Inspector

3. **Click "+ Add Effect"** to open library

4. **Choose effect**:
   - Search or filter by category (All / Transform / Text)
   - Transform effects work with all layers
   - Text effects only work with text layers

5. **Configure effect**:
   - **Duration**: 0.1s to 10s (slider + input)
   - **Start Time**: When effect begins (synced with playhead)
   - **Easing**: 13 presets (linear, power, back, elastic, bounce)
   - **Effect Parameters**: Direction, distance, degrees, etc.

6. **Manage effects**:
   - **Reorder**: Drag by handle icon (6 dots)
   - **Enable/Disable**: Toggle switch (green = on)
   - **Remove**: Click X button

7. **Preview**: Press `Space` or scrub timeline to see animation

### Available Animation Effects

**Transform Effects** (all layer types):
- **Fade**: Opacity transition in/out
- **Slide**: Move from direction
- **Scale**: Grow or shrink
- **Rotate**: Spin effect
- **Bounce**: Bounce animation
- **Elastic**: Spring effect

**Text Effects** (text layers only):
- **Typewriter**: Character-by-character reveal
- **Fade Per Character**: Sequential character fade
- **Slide Per Word**: Words slide in
- **Blur In**: Text sharpens

### Timeline Controls

- **Play/Pause**: Click button or press `Space`
- **Scrub**: Click timeline ruler to seek
- **Zoom**: Buttons (0.25x to 4x)
- **Move Clip**: Drag clip left/right
- **Trim Clip**: Drag clip edges

### Export Video 📹

1. **Click "Export"** button in toolbar
2. **Select settings**:
   - Format: MP4
   - Resolution: 1080p
   - FPS: 30
3. **Click "Start Export"**
4. **Monitor progress** bar (0-100%)
5. **Find video** in `exports/` directory when complete

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Space` | Play/Pause |
| `Delete` / `Backspace` | Delete selected layer |
| `Ctrl/Cmd+D` | Duplicate layer |
| `Escape` | Deselect layer |
| `Ctrl/Cmd+Z` | Undo |
| `Ctrl/Cmd+Shift+Z` | Redo |
| `Ctrl/Cmd+Y` | Redo (alternative) |
| `Ctrl/Cmd+S` | Save (shows auto-save message) |
| `?` | Show keyboard shortcuts help |

## ✅ Features Implemented

**MVP Core (100%)**:
- ✅ Project management (create, list, auto-save)
- ✅ Layer management (add, delete, duplicate, reorder)
- ✅ Transform controls (position, scale, rotation, anchor, opacity)
- ✅ Shape layers (rectangle, ellipse, fill color)
- ✅ Text layers (content, font, size, weight, alignment, color)
- ✅ Timeline (play, pause, scrub, zoom, move/trim clips)
- ✅ Canvas preview (real-time 2D rendering)
- ✅ Undo/Redo system (50 states)
- ✅ Keyboard shortcuts
- ✅ Export to MP4 (FFmpeg encoding)
- ✅ Deterministic rendering (seeded RNG)
- ✅ Transform handles on canvas

**Animation System (90%)**:
- ✅ Effect library (10+ presets)
- ✅ Effect configurator (duration, easing, parameters)
- ✅ Effect management (add, remove, reorder, enable/disable)
- ✅ Real-time preview with timeline scrubbing
- ✅ Export with animation effects
- ✅ Comprehensive error handling

## ⚠️ Known Limitations

**Not Yet Implemented**:
- Image/Video asset loading (upload UI exists, rendering pending)
- Timeline visualization bars for effects (use configurator to see timing)
- Effect preview animations in library
- Custom bezier curve editor for easing
- Text layers with animation effects (Phase 9)
- Custom font upload (Phase 10)
- Visual effects: blur, glow, chroma key (Phase 11)
- Audio tracks (Phase 12)
- Multi-user collaboration

**Workarounds**:
- Use effect configurator for timing (no timeline bars)
- Effect names/descriptions are clear (no animated previews needed)
- 13 easing presets cover most use cases (no custom curves needed)

## 🛠️ Troubleshooting

### Build Errors

```bash
# Rebuild individual packages
pnpm --filter '@video-editor/core' build
pnpm --filter '@video-editor/renderer' build
pnpm --filter '@video-editor/ui-kit' build

# Clear cache and reinstall everything
rm -rf node_modules packages/*/node_modules apps/*/node_modules
rm pnpm-lock.yaml
pnpm install
pnpm build:packages
```

### API Won't Start

```bash
# Check if port 3000 is in use
lsof -i :3000

# Kill existing process
lsof -ti :3000 | xargs kill

# Regenerate Prisma client
cd infra/prisma
npx prisma generate
cd ../..

# Restart API
cd apps/api
pnpm dev
```

### Web Won't Start

```bash
# Check if port 3001 is in use
lsof -i :3001

# Kill existing process
lsof -ti :3001 | xargs kill

# Clear Next.js cache
cd apps/web
rm -rf .next
pnpm dev
```

### Export Fails

```bash
# Check FFmpeg installed
ffmpeg -version

# Install FFmpeg if missing
brew install ffmpeg  # macOS
apt install ffmpeg   # Linux

# Check server logs for errors
cd apps/api
pnpm dev  # Watch console output

# See detailed troubleshooting
cat EXPORT_WITH_ANIMATIONS.md
```

### Animation Effects Not Showing

```bash
# Rebuild packages (effects are in ui-kit)
pnpm build:packages

# Hard refresh browser
# Mac: Cmd+Shift+R
# Windows/Linux: Ctrl+Shift+R

# Check browser console for errors
# Press F12 → Console tab
```

### Input Values Not Visible

If you can't see text in effect configurator inputs:
- Effect configurator uses light gray background (bg-gray-50)
- Rebuild ui-kit package: `pnpm --filter '@video-editor/ui-kit' build`
- Hard refresh browser after rebuild

## Project Structure

```
/Users/al03161224/Desktop/work/video-render-testing/
├── apps/
│   ├── api/          # NestJS backend API
│   └── web/          # Next.js frontend
├── packages/
│   ├── core/         # Shared types and utilities
│   ├── renderer/     # Canvas rendering engine
│   ├── shaders/      # GLSL shaders
│   ├── ffmpeg/       # Video encoding (future)
│   └── ui-kit/       # Shared UI components (future)
├── infra/
│   └── prisma/       # Database schema and migrations
└── dev.db            # SQLite database file
```

## Development

- Database: SQLite (dev.db in project root)
- API runs on port 3000
- Web app runs on port 3001
- Auto-save triggers every 30 seconds when changes are detected
- Changes to packages require rebuilding: `pnpm build:packages`

## 📚 Documentation

| File | Purpose |
|------|---------|
| `QUICKSTART.md` | This file - setup and basic usage |
| `ANIMATION_EFFECTS_TESTING.md` | Complete UI testing guide for animation effects |
| `EXPORT_WITH_ANIMATIONS.md` | Export technical details and troubleshooting |
| `PHASE_8_SUMMARY.md` | Animation effects system overview |
| `UPDATE_LOG.md` | Development changelog with all features |
| `specs/001-video-editor/spec.md` | Full feature specification |
| `specs/001-video-editor/tasks.md` | Implementation task list with progress |
| `specs/001-video-editor/plan.md` | Technical architecture plan |

## 💡 Tips & Best Practices

### Performance
- Keep layer count under 50 for smooth preview (60fps)
- Use simpler effects for real-time preview
- Export may take time for long videos (be patient)
- Monitor FPS counter on canvas overlay

### Animation Effects
- Start with simple effects (Fade, Slide) before complex ones
- Use "power2.out" easing for natural-feeling transitions
- Stack effects in logical order (effects apply bottom to top)
- Use enable/disable to compare results without deleting
- Preview frequently while configuring effects

### Workflow
- Use keyboard shortcuts for speed (`Space`, `Ctrl+D`, `Delete`)
- Auto-save runs every 30 seconds (no need to save manually)
- Use Undo/Redo liberally (`Ctrl+Z`, `Ctrl+Shift+Z`)
- Duplicate layers to experiment without losing originals
- Save project before major export attempts

### Export
- Test with short videos first (5-10 seconds)
- Check preview matches desired output before export
- Monitor server logs during export for errors
- Keep exports directory clean (MP4 files can be large)
- If export fails, check FFmpeg logs in server console

## 🎯 Example Workflow: First Animated Video

**Goal**: Create a 5-second video with animated shape

1. **Create project** (http://localhost:3001/projects)
   - Click "Create New Project"
   - 1920x1080, 30fps, 5000ms
   - Click "Create"

2. **Add shape layer**
   - Click "+" in Layers panel
   - Select "Add Shape Layer"

3. **Style shape** (Properties tab)
   - Change type to "Ellipse"
   - Choose blue fill color
   - Set width: 200, height: 200

4. **Add fade animation** (Animations tab)
   - Click "+ Add Effect"
   - Search "fade"
   - Click "Fade In/Out" card
   - Duration: 1s, Easing: "power2.out"

5. **Add scale animation**
   - Click "+ Add Effect" again
   - Choose "Scale In/Out"
   - Duration: 1s, Easing: "back.out"

6. **Preview**
   - Press `Space` to play
   - Scrub timeline to see different times
   - Verify smooth animation

7. **Export**
   - Click "Export" button
   - MP4, 1080p, 30fps
   - Click "Start Export"
   - Wait for 100% completion

8. **Verify**
   - Find file in `exports/` directory
   - Play MP4 to verify animations work

**Congratulations!** You've created your first animated video. 🎉

## 🆘 Getting Help

1. **Check documentation** files listed above
2. **Browser console**: Press F12 → Console tab for frontend errors
3. **Server logs**: Check terminal running `apps/api` for backend errors
4. **Database**: Run `npx prisma studio` to inspect database
5. **FFmpeg logs**: Server console captures FFmpeg stderr output

## 🚀 Next Development Steps

**Upcoming phases**:
1. **Phase 9**: Text layers with text-specific animation effects
2. **Phase 10**: Custom font upload and management
3. **Phase 11**: Visual effects (blur, glow, color matrix, chroma key)
4. **Phase 12**: Audio tracks and mixing
5. **Phase 13**: Polish, optimization, comprehensive testing

**See `specs/001-video-editor/tasks.md` for detailed task list and progress.**

---

**Ready to create amazing videos!** 🎬✨

*Last updated: 2025-11-15 | Phase 8 Complete (Animation Effects System)*
