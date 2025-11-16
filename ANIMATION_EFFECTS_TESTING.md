# Animation Effects System - Testing Guide

## Overview
The animation effects system is now fully integrated into the editor UI. This guide will help you test the complete workflow.

## Prerequisites

1. **Build the packages:**
   ```bash
   pnpm build:packages
   ```

   **Note**: If you encounter build errors, rebuild individual packages:
   ```bash
   pnpm --filter '@video-editor/core' build
   pnpm --filter '@video-editor/ui-kit' build
   ```

2. **Start the development server:**
   ```bash
   cd apps/web
   pnpm dev
   ```

3. **Access the editor:**
   Open http://localhost:3001 in your browser

## Testing Workflow

### Step 1: Create or Open a Project
1. Go to http://localhost:3001/projects
2. Click "Create New Project" or open an existing one
3. You should see the editor interface with Timeline, Canvas, Layers, and Inspector panels

### Step 2: Add a Layer
1. Click the "+" button in the Layers panel
2. Choose "Add Shape Layer" or "Add Text Layer"
3. The new layer should appear in both the Layers panel and on the canvas

### Step 3: Access Animation Effects
1. Select the layer you just created (click on it in the Layers panel)
2. Look at the **Inspector Panel** on the right
3. You should see two tabs: **Properties** and **Animations**
4. Click on the **Animations** tab

### Step 4: Add an Animation Effect
1. In the Animations tab, click the **"+ Add Effect"** button
2. The Effect Library should appear showing all available effects
3. You can:
   - Browse effects in the grid view
   - Use the category tabs (All / Transform / Text)
   - Search for effects using the search bar
   - See compatibility filters based on your selected layer type

### Step 5: Configure the Effect
1. Click on an effect card (e.g., "Fade In/Out")
2. The effect library will close and the effect will be added
3. You should now see the **Effect Configurator** for your new effect
4. Available controls:
   - **Enable/Disable toggle** (green = enabled, gray = disabled)
   - **Duration** (0.1s to 10s)
   - **Start Time** (synced with timeline playhead)
   - **Easing** (13 different easing options)
   - **Effect-specific parameters** (direction, distance, etc.)
   - **Remove button** (X icon)

### Step 6: Test Different Effects

#### Transform Effects (work with all layer types)
- **Fade**: Control opacity transition (in/out, from/to values)
- **Slide**: Slide from direction (left/right/up/down, distance)
- **Scale**: Grow or shrink (in/out, from/to scale)
- **Rotate**: Spin effect (clockwise/counterclockwise, degrees)
- **Bounce**: Bounce animation (in/out, height)
- **Elastic**: Elastic spring effect (in/out, amplitude)

#### Text Effects (work with text layers only)
- **Typewriter**: Characters appear one by one (speed control)
- **Fade Per Character**: Each character fades in (stagger delay)
- **Slide Per Word**: Words slide in (direction, stagger, distance)
- **Blur In**: Text starts blurred and sharpens (blur amount)

### Step 7: Multiple Effects
1. Click "+ Add Effect" again to add another effect
2. You can stack multiple effects on the same layer
3. Each effect has its own configurator
4. Effects are applied in the order they appear
5. **Drag and drop** to reorder effects:
   - Click and hold the drag handle icon (6 dots) on the left of any effect
   - Drag up or down to reorder
   - The effect being dragged will appear semi-transparent
   - Release to drop in the new position

### Step 8: Edit Effect Parameters
1. **Click into input fields** - you should now be able to type values directly
2. Change any parameter:
   - Duration (0.1s to 10s)
   - Start Time (seconds)
   - Easing (dropdown with 13 options)
   - Effect-specific parameters (direction, distance, degrees, etc.)
3. **Verify default values** - all fields should show sensible defaults:
   - Fade: from=0, to=1, direction=in
   - Slide: direction=left, distance=200px
   - Scale: from=0, to=1, direction=in
   - Rotate: degrees=360, direction=clockwise
   - Bounce: height=100px, direction=in
   - Elastic: amplitude=1, direction=in
   - Typewriter: charactersPerSecond=10
   - FadePerCharacter: stagger=0.05s, from=start
   - SlidePerWord: stagger=0.1s, distance=50px
   - BlurIn: blurAmount=20px
4. The changes are saved automatically
5. Check the "Animations" tab - you should see all applied effects with updated values

### Step 9: Remove an Effect
1. Click the **X button** on an effect configurator
2. The effect should be removed from the list
3. The layer's animations array is updated

### Step 10: Verify Data Persistence
1. Make changes to effects
2. Save the project (it should auto-save)
3. Refresh the page or reopen the project
4. Select the layer and go to Animations tab
5. All effects should still be there with correct parameters

## Expected Behavior

### ✅ What Should Work
- Switching between Properties and Animations tabs
- Adding effects from the library
- Configuring effect parameters with visible black text on gray background
- Multiple effects on a single layer
- **Drag-and-drop reordering of effects**
- Enable/disable toggle
- Removing effects
- Effect data persistence
- Layer compatibility filtering
- Search and category filtering
- Start time synced with playhead position
- **Real-time animation preview** - effects render on canvas
- **Animation in exports** - effects included in exported videos
- **Timeline scrubbing** - effects evaluate at playhead position

### ⚠️ Known Limitations (Future Enhancements)
- **No timeline visualization**: Effect duration bars not shown on timeline yet (T210-T212)
- **No timeline drag handles**: Can't adjust effect timing directly on timeline
- **No custom bezier curves**: Advanced easing editor not implemented (T198)

**Note**: Core animation system is fully functional. These are nice-to-have features for future iterations.

## Data Structure

When you add effects, they are stored in the layer's `animations` array:

```typescript
{
  id: "layer-123",
  type: "shape",
  animations: [
    {
      id: "effect-456",
      type: "fade",
      name: "fade effect",
      direction: "in",
      from: 0,
      to: 1,
      duration: 1,
      startTime: 0,
      ease: "power2.out",
      enabled: true
    }
  ]
}
```

## Troubleshooting

### Input Fields Not Accepting Text (FIXED)
**Issue**: Could not type values into effect configurator input fields
**Root Cause**: TypeScript type narrowing issue with `Partial<AnimationEffect>` union type
**Fix Applied**: Changed `updateEffect` parameter type to `any` with type assertion
- Rebuilt @video-editor/core with all default values
- Rebuilt @video-editor/ui-kit with fixed React imports and dependency
- All input fields should now accept user input

**If still experiencing issues:**
1. Clear browser cache and reload (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)
2. Check browser console for errors
3. Verify packages built successfully:
   ```bash
   pnpm --filter '@video-editor/core' build
   pnpm --filter '@video-editor/ui-kit' build
   cd apps/web && pnpm dev
   ```

### Effects Panel Not Showing
- Make sure you've selected a layer first
- Check the Animations tab is selected (not Properties)
- Verify the build completed successfully

### Effect Library Empty
- Check browser console for errors
- Verify @video-editor/core package built correctly
- Try rebuilding: `pnpm build:packages`

### Changes Not Saving
- Check browser console for API errors
- Verify the project saved successfully (check for save indicator)
- Try manually saving the project

### Missing Default Values
- All effect types should now have complete default values
- If a field shows undefined/null, report this as a bug
- Default values are defined in `/packages/core/src/animations/presets.ts`

## Next Steps

To complete the animation effects system:

1. **Renderer Integration** (T207-T209):
   - Call `compileEffect()` in the renderer
   - Apply compiled keyframes to layer transforms
   - Update canvas preview with animated effects

2. **Timeline Visualization** (T210-T212):
   - Show effect duration bars on timeline
   - Add drag handles for timing adjustment
   - Visual indicators for effect start/end

3. **Polish**:
   - Add effect reordering (drag to reorder)
   - Add effect preview animations
   - Add custom bezier curve editor

## Questions or Issues?

If you encounter any problems or have questions, check:
1. Browser console for errors
2. Network tab for failed API calls
3. React DevTools for state inspection
4. Animation effects data in Zustand store

Happy testing! 🎉
