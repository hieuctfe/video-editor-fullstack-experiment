'use client';

import { useEffect, useRef } from 'react';
import { useEditorStore } from '../../stores/editor';
import { TransformHandles } from './TransformHandles';
import {
  compileEffect,
  compileTextEffect,
  calculateCharacterPositionsWithCanvas,
  type CompiledKeyframes,
  type TextAnimationData
} from '@video-editor/core';

export function PreviewCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { project, playhead } = useEditorStore();

  // Re-render when playhead changes or project changes
  useEffect(() => {
    if (canvasRef.current && project) {
      renderFrame();
    }
  }, [playhead, project]);

  /**
   * Apply animation effects to a layer's transform at current time
   */
  const applyAnimationEffects = (layer: any, baseTransform: any): any => {
    if (!layer.animations || layer.animations.length === 0) {
      return baseTransform;
    }

    // Current time in seconds
    const currentTime = playhead / 1000;

    // Start with base transform values
    let animatedTransform = { ...baseTransform };
    let animatedOpacity = layer.opacity;

    // Apply each enabled effect
    layer.animations.forEach((effect: any) => {
      if (!effect.enabled) return;

      // Check if effect is active at current time
      const effectStart = effect.startTime;
      const effectEnd = effect.startTime + effect.duration;

      if (currentTime >= effectStart && currentTime <= effectEnd) {
        // Compile effect to keyframes
        const compiled = compileEffect(effect, baseTransform, layer.dimensions);

        // Evaluate keyframes at current time
        if (compiled.position) {
          animatedTransform.position = evaluateKeyframes(compiled.position, currentTime);
        }
        if (compiled.scale) {
          animatedTransform.scale = evaluateKeyframes(compiled.scale, currentTime);
        }
        if (compiled.rotation) {
          const rotation = evaluateKeyframes(compiled.rotation, currentTime);
          animatedTransform.rotation = typeof rotation === 'number' ? rotation : rotation.value;
        }
        if (compiled.opacity) {
          const opacity = evaluateKeyframes(compiled.opacity, currentTime);
          animatedOpacity = typeof opacity === 'number' ? opacity : opacity.value;
        }
      }
    });

    return { transform: animatedTransform, opacity: animatedOpacity };
  };

  /**
   * Evaluate keyframes at a specific time
   */
  const evaluateKeyframes = (keyframes: any[], time: number): any => {
    if (keyframes.length === 0) return null;
    if (keyframes.length === 1) return keyframes[0].value;

    // Find surrounding keyframes
    let before = keyframes[0];
    let after = keyframes[keyframes.length - 1];

    for (let i = 0; i < keyframes.length - 1; i++) {
      if (time >= keyframes[i].time && time <= keyframes[i + 1].time) {
        before = keyframes[i];
        after = keyframes[i + 1];
        break;
      }
    }

    // If at or before first keyframe
    if (time <= before.time) return before.value;
    // If at or after last keyframe
    if (time >= after.time) return after.value;

    // Linear interpolation between keyframes
    const t = (time - before.time) / (after.time - before.time);
    return interpolateValue(before.value, after.value, t);
  };

  /**
   * Interpolate between two values
   */
  const interpolateValue = (a: any, b: any, t: number): any => {
    // Number interpolation
    if (typeof a === 'number' && typeof b === 'number') {
      return a + (b - a) * t;
    }

    // Vec2 interpolation
    if (a && b && typeof a === 'object' && 'x' in a && 'y' in a) {
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
      };
    }

    // Default: return target value
    return t < 0.5 ? a : b;
  };

  const renderFrame = () => {
    const canvas = canvasRef.current;
    if (!project || !canvas) return;

    try {
      // Get the canvas context for drawing
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Clear canvas with background color
      ctx.fillStyle = project.settings.backgroundColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Render each track's layers at current time
      project.tracks.forEach((track) => {
        if (track.muted) return;

        track.clips.forEach((clip) => {
          // Check if clip is active at current playhead
          if (
            playhead >= clip.startTime &&
            playhead < clip.startTime + clip.duration
          ) {
            // Find the layer for this clip
            const layer = project.layers.find((l) => l.id === clip.layerId);
            if (!layer || !layer.visible) return;

            // Save context state
            ctx.save();

            // Apply animation effects to get animated transform and opacity
            const animated = applyAnimationEffects(layer, layer.transform);
            const { transform, opacity } = animated;
            ctx.globalAlpha = opacity;

            // Calculate center point
            const centerX = canvas.width / 2 + transform.position.x;
            const centerY = canvas.height / 2 + transform.position.y;

            // Apply transformations
            ctx.translate(centerX, centerY);
            ctx.rotate((transform.rotation * Math.PI) / 180);
            ctx.scale(transform.scale.x, transform.scale.y);

            // Render based on layer type
            switch (layer.type) {
              case 'shape':
                renderShapeLayer(ctx, layer, canvas);
                break;
              case 'text':
                renderTextLayer(ctx, layer);
                break;
              case 'image':
              case 'video':
                // TODO: Load and render assets
                renderPlaceholder(ctx, layer);
                break;
            }

            // Restore context state
            ctx.restore();
          }
        });
      });
    } catch (error) {
      console.error('Render error:', error);
    }
  };

  const renderShapeLayer = (ctx: CanvasRenderingContext2D, layer: any, canvas: HTMLCanvasElement) => {
    const { dimensions, fill, shapeType } = layer;
    const width = dimensions?.width || 200;
    const height = dimensions?.height || 200;

    // Set fill color
    if (fill) {
      ctx.fillStyle = `rgba(${fill.r}, ${fill.g}, ${fill.b}, ${fill.a})`;
    } else {
      ctx.fillStyle = '#ff0000';
    }

    // Adjust for anchor point - anchor is in normalized coordinates (0-1)
    // For anchor (0.5, 0.5), we want the shape centered at the transform origin
    const anchorOffsetX = width * layer.transform.anchor.x;
    const anchorOffsetY = height * layer.transform.anchor.y;

    switch (shapeType) {
      case 'rectangle':
        ctx.fillRect(-anchorOffsetX, -anchorOffsetY, width, height);
        break;
      case 'ellipse':
        ctx.beginPath();
        ctx.ellipse(-anchorOffsetX + width / 2, -anchorOffsetY + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      default:
        ctx.fillRect(-anchorOffsetX, -anchorOffsetY, width, height);
    }
  };

  /**
   * Check if layer has text-specific animation effects
   */
  const hasTextAnimations = (layer: any): boolean => {
    if (!layer.animations || layer.animations.length === 0) return false;

    const textAnimationTypes = ['typewriter', 'fadePerCharacter', 'slidePerWord', 'blurIn'];
    return layer.animations.some((anim: any) =>
      anim.enabled && textAnimationTypes.includes(anim.type)
    );
  };

  /**
   * Render text layer with character-level animations
   */
  const renderAnimatedTextLayer = (ctx: CanvasRenderingContext2D, layer: any) => {
    const {
      content,
      fontSize,
      fontFamily,
      color,
      fontWeight,
      fontStyle,
      align,
      letterSpacing,
      lineHeight
    } = layer;

    const text = content || 'Text';
    const currentTime = playhead / 1000; // Convert to seconds

    ctx.font = `${fontStyle || 'normal'} ${fontWeight || 400} ${fontSize || 48}px ${fontFamily || 'Arial'}`;
    ctx.textBaseline = 'middle';

    // Calculate character positions
    const characters = calculateCharacterPositionsWithCanvas(
      ctx,
      text,
      fontSize || 48,
      fontFamily || 'Arial',
      letterSpacing || 0,
      lineHeight || 1.2,
      fontWeight || 400,
      fontStyle || 'normal',
      align || 'center'
    );

    // Process each text animation effect
    const textAnimations: TextAnimationData[] = [];
    if (layer.animations) {
      layer.animations.forEach((effect: any) => {
        if (!effect.enabled) return;

        const textAnimData = compileTextEffect(
          effect,
          text,
          fontSize || 48,
          fontFamily || 'Arial',
          letterSpacing || 0,
          lineHeight || 1.2,
          fontWeight || 400,
          fontStyle || 'normal',
          align || 'center'
        );

        if (textAnimData) {
          textAnimations.push(textAnimData);
        }
      });
    }

    // Render each character with animations applied
    characters.forEach((charInfo, index) => {
      let charOpacity = 1;
      let offsetX = 0;
      let offsetY = 0;
      let visible = true;

      // Apply all text animations to this character
      textAnimations.forEach((animData) => {
        if (animData.type === 'typewriter' && animData.characterTimings) {
          const timing = animData.characterTimings.find(t => t.charIndex === index);
          if (timing) {
            // Character is only visible after its startTime
            if (currentTime < timing.startTime) {
              visible = false;
            }
          }
        }

        if (animData.type === 'fadePerCharacter' && animData.characterTimings) {
          const timing = animData.characterTimings.find(t => t.charIndex === index);
          if (timing) {
            if (currentTime < timing.startTime) {
              charOpacity = 0;
            } else if (currentTime >= timing.startTime && currentTime <= timing.endTime) {
              // Fade in progress
              const progress = (currentTime - timing.startTime) / (timing.endTime - timing.startTime);
              charOpacity *= progress;
            }
            // else: fully visible (charOpacity stays 1)
          }
        }

        if (animData.type === 'slidePerWord' && animData.wordTimings) {
          // Find which word this character belongs to
          // For simplicity, we'll apply the effect based on character index
          // In a more sophisticated implementation, we'd track word membership
          const wordIndex = Math.floor(index / 5); // Rough approximation: ~5 chars per word
          const timing = animData.wordTimings[wordIndex];

          if (timing) {
            if (currentTime < timing.startTime) {
              offsetX = timing.offset.x;
              offsetY = timing.offset.y;
              charOpacity = 0;
            } else if (currentTime >= timing.startTime && currentTime <= timing.endTime) {
              // Slide in progress
              const progress = (currentTime - timing.startTime) / (timing.endTime - timing.startTime);
              offsetX = timing.offset.x * (1 - progress);
              offsetY = timing.offset.y * (1 - progress);
              charOpacity *= progress;
            }
            // else: fully in position (offsets stay 0)
          }
        }
      });

      // Skip invisible characters
      if (!visible || charOpacity <= 0) return;

      // Render this character
      ctx.save();
      ctx.globalAlpha = charOpacity;
      ctx.fillStyle = color || '#ffffff';
      ctx.fillText(charInfo.char, charInfo.x + offsetX, charInfo.y + offsetY);
      ctx.restore();
    });
  };

  const renderTextLayer = (ctx: CanvasRenderingContext2D, layer: any) => {
    // Check if layer has text animations
    if (hasTextAnimations(layer)) {
      renderAnimatedTextLayer(ctx, layer);
      return;
    }

    // Standard text rendering (no animations)
    const { content, fontSize, fontFamily, color, fontWeight, fontStyle, align, letterSpacing, lineHeight } = layer;

    ctx.font = `${fontStyle || 'normal'} ${fontWeight || 400} ${fontSize || 48}px ${fontFamily || 'Arial'}`;
    ctx.fillStyle = color || '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.textAlign = align || 'center';

    // Apply letter spacing if specified
    if (letterSpacing && letterSpacing !== 0) {
      ctx.letterSpacing = `${letterSpacing}px`;
    }

    // Handle multi-line text with line height
    const text = content || 'Text';
    const lines = text.split('\n');
    const lineHeightMultiplier = lineHeight || 1.2;
    const actualLineHeight = (fontSize || 48) * lineHeightMultiplier;

    // Calculate vertical offset to center all lines
    const totalHeight = actualLineHeight * (lines.length - 1);
    const startY = -totalHeight / 2;

    lines.forEach((line, index) => {
      ctx.fillText(line, 0, startY + index * actualLineHeight);
    });

    // Reset letter spacing
    if (letterSpacing && letterSpacing !== 0) {
      ctx.letterSpacing = '0px';
    }
  };

  const renderPlaceholder = (ctx: CanvasRenderingContext2D, layer: any) => {
    // Render a placeholder for image/video layers
    const width = 200;
    const height = 150;
    const anchorOffsetX = width * layer.transform.anchor.x;
    const anchorOffsetY = height * layer.transform.anchor.y;

    ctx.fillStyle = '#333333';
    ctx.fillRect(-anchorOffsetX, -anchorOffsetY, width, height);

    ctx.fillStyle = '#ffffff';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(layer.type.toUpperCase(), -anchorOffsetX + width / 2, -anchorOffsetY + height / 2);
  };

  const canvasWidth = project?.settings.dimensions.width || 1920;
  const canvasHeight = project?.settings.dimensions.height || 1080;

  return (
    <div className="relative inline-block">
      <canvas
        ref={canvasRef}
        width={canvasWidth}
        height={canvasHeight}
        className="border border-gray-700 shadow-2xl"
        style={{
          maxWidth: '100%',
          maxHeight: '100%',
          objectFit: 'contain',
        }}
      />

      {/* Transform Handles Overlay */}
      <TransformHandles canvasWidth={canvasWidth} canvasHeight={canvasHeight} />

      {/* Canvas Overlay - FPS Counter */}
      <div className="absolute top-2 left-2 bg-black/50 px-2 py-1 rounded text-xs pointer-events-none z-50">
        {project?.settings.framerate || 30} FPS
      </div>
    </div>
  );
}
