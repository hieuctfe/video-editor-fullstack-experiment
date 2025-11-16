# Debug Export Animations - Instructions

## Problem
Animations work in preview but not in export.

## Diagnostic Logging Added

I've added comprehensive logging to the export service to help diagnose the issue. The logs will show:

1. **Project data inspection** - What animations are in the project when export starts
2. **Per-layer animation counts** - How many animations each layer has
3. **Effect processing** - Details of each effect being evaluated
4. **Timing information** - Whether effects are active at current time
5. **Compiled keyframes** - The result of effect compilation
6. **Final transform values** - The animated transform and opacity being applied

## How to Test

### 1. Restart the API Server

```bash
cd apps/api
pnpm dev
```

Watch the console output carefully.

### 2. Create a Test Project

1. Open http://localhost:3001/projects
2. Create new project: 1920x1080, 30fps, 5000ms (5 seconds)
3. Add a shape layer (rectangle or ellipse)
4. Select the layer

### 3. Add Animation Effect

1. Go to "Animations" tab in Inspector
2. Click "+ Add Effect"
3. Choose "Fade In/Out" or "Scale In/Out"
4. Configure:
   - **Duration**: 2 seconds
   - **Start Time**: 0 seconds
   - **Easing**: power2.out
   - **Ensure toggle is GREEN (enabled)**

### 4. Verify Preview Works

1. Press `Space` to play
2. Scrub timeline
3. **Verify animation is visible in preview**

### 5. Export

1. Click "Export" button
2. Select MP4, 1080p, 30fps
3. Click "Start Export"
4. **Watch the API console output**

### 6. Check Logs

Look for these log patterns in the API console:

#### Expected Log Pattern (if animations are present):

```
[processExport] Project layers with animations:
  Layer layer-xxx (shape): 1 animations
    - fade: enabled=true, startTime=0, duration=2
```

#### Animation Processing Logs:

```
[applyAnimationEffects] Layer layer-xxx has 1 animations
[applyAnimationEffects] Current time: 0.5s
[applyAnimationEffects] Processing effect: fade, enabled: true
[applyAnimationEffects] Effect fade: start=0s, end=2s, currentTime=0.5s
[applyAnimationEffects] Effect fade is ACTIVE, compiling...
[applyAnimationEffects] Compiled keyframes: {
  "opacity": [
    { "time": 0, "value": 0 },
    { "time": 2, "value": 1 }
  ]
}
[applyAnimationEffects] Final result: {
  position: { x: 0, y: 0 },
  scale: { x: 1, y: 1 },
  rotation: 0,
  opacity: 0.25
}
```

## Common Issues to Check

### Issue 1: No animations in project data

**Symptom**:
```
[processExport] Project layers with animations:
  Layer layer-xxx (shape): 0 animations
```

**Root cause**: Animations not being saved to project

**Fix**:
- Verify animations appear in Animations tab
- Check auto-save is working (wait 30 seconds after adding effect)
- Try manual save (`Ctrl+S`)
- Refresh page and reopen project to verify animations persisted

### Issue 2: Effect is disabled

**Symptom**:
```
[applyAnimationEffects] Processing effect: fade, enabled: false
[applyAnimationEffects] Effect fade is disabled, skipping
```

**Root cause**: Toggle is gray (disabled) instead of green (enabled)

**Fix**:
- Click toggle in effect configurator to turn green
- Ensure you see green checkmark/toggle
- Save project after enabling

### Issue 3: Effect timing doesn't overlap video

**Symptom**:
```
[applyAnimationEffects] Effect fade: start=5s, end=7s, currentTime=0.5s
[applyAnimationEffects] Effect fade is NOT ACTIVE at current time
```

**Root cause**: Effect starts after video ends (e.g., 5 second video, effect starts at 5s)

**Fix**:
- Set effect startTime to 0 or within video duration
- Adjust effect duration to fit within video length
- For 5s video, use startTime=0, duration=2 (effect runs from 0s to 2s)

### Issue 4: compileEffect returns empty

**Symptom**:
```
[applyAnimationEffects] Compiled keyframes: {}
```

**Root cause**: Effect compilation failed or returned no keyframes

**Fix**:
- Check if @video-editor/core is built: `pnpm --filter '@video-editor/core' build`
- Verify effect type is valid (fade, slide, scale, rotate, etc.)
- Check browser console for preview errors
- Try different effect type to isolate issue

### Issue 5: Keyframe evaluation returns null/undefined

**Symptom**:
```
[applyAnimationEffects] Compiled keyframes: { "opacity": [...] }
// But no change in final result
```

**Root cause**: evaluateKeyframes returning invalid values

**Fix**:
- Check that keyframes have valid time and value properties
- Verify interpolation logic in evaluateKeyframes method
- Compare with preview canvas logic (should be identical)

## Comparison with Preview

The preview canvas (`apps/web/components/canvas/PreviewCanvas.tsx`) uses nearly identical logic:

1. Checks if layer has animations
2. Iterates through enabled effects
3. Checks if effect is active at current time
4. Calls `compileEffect()` from `@video-editor/core`
5. Calls `evaluateKeyframes()` at current playhead time
6. Applies animated transform and opacity

**Key difference**: Preview uses `playhead` (milliseconds), export uses `currentTime` (also milliseconds), then converts to seconds for effect evaluation.

## What to Report

Please share the API console logs showing:

1. **Project data logs** (first log block showing layer animations)
2. **Effect processing logs** (all `[applyAnimationEffects]` messages)
3. **Any errors or warnings**
4. **Whether effect toggle was green (enabled)**
5. **What effect type you used (fade, scale, etc.)**
6. **Effect timing settings (startTime, duration)**

With this information, we can pinpoint exactly where the animation data is getting lost or not being applied.

## Quick Checklist

Before reporting, verify:

- [ ] Effect toggle is GREEN in UI
- [ ] Animation shows in preview when you scrub/play
- [ ] Project was saved after adding effect (wait 30s or Ctrl+S)
- [ ] Effect timing overlaps with video duration (e.g., startTime=0, duration=2 for 5s video)
- [ ] API server was restarted to get latest code with logging
- [ ] You checked the API console output during export

## Next Steps

Once you run the export and share the logs, we'll be able to see:
- Whether animations are in the project data
- Whether effects are being processed
- Whether effect compilation is working
- Whether keyframe evaluation is returning valid values
- What the final animated values are

This will tell us exactly where the issue is occurring.
