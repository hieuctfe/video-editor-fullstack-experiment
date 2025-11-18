import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import * as path from 'path';
import * as fs from 'fs/promises';
import { createCanvas, CanvasRenderingContext2D } from 'canvas';
import { spawn } from 'child_process';
import {
  compileEffect,
  compileTextEffect,
  calculateCharacterPositionsWithCanvas,
  type TextAnimationData
} from '@video-editor/core';

@Injectable()
export class ExportService {
  private prisma = new PrismaClient();

  async createExportJob(projectId: string, settings: any = {}) {
    // Get the project data
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    // Create export job
    const job = await this.prisma.exportJob.create({
      data: {
        projectId,
        userId: project.ownerId,
        settings: JSON.stringify(settings),
        status: 'pending',
        progress: 0,
      },
    });

    // Start export process asynchronously (in a real app, this would use a job queue)
    this.processExport(job.id, project).catch((error) => {
      console.error('Export failed:', error);
      this.prisma.exportJob.update({
        where: { id: job.id },
        data: {
          status: 'failed',
          error: error.message,
        },
      });
    });

    return job;
  }

  async getExportStatus(jobId: string) {
    return this.prisma.exportJob.findUnique({
      where: { id: jobId },
    });
  }

  async getDownloadPath(jobId: string) {
    const job = await this.prisma.exportJob.findUnique({
      where: { id: jobId },
    });

    if (!job || !job.outputKey) {
      throw new Error('Export not ready');
    }

    return { path: job.outputKey, status: job.status };
  }

  private async processExport(jobId: string, project: any) {
    // Update status to processing
    await this.prisma.exportJob.update({
      where: { id: jobId },
      data: { status: 'processing', progress: 0.1 },
    });

    // Parse project data
    const projectData = JSON.parse(project.data);

    // Create output directory if it doesn't exist
    const outputDir = path.join(process.cwd(), 'exports');
    await fs.mkdir(outputDir, { recursive: true });

    // Generate output filename
    const timestamp = Date.now();
    const outputPath = path.join(outputDir, `export-${jobId}-${timestamp}.mp4`);

    try {
      await this.renderVideo(projectData, outputPath, jobId, outputDir);

      // Mark as completed
      await this.prisma.exportJob.update({
        where: { id: jobId },
        data: {
          status: 'completed',
          progress: 1,
          outputKey: outputPath,
          completedAt: new Date(),
        },
      });
    } catch (error) {
      throw error;
    }
  }

  private async renderVideo(projectData: any, outputPath: string, jobId: string, outputDir: string) {
    const { dimensions, framerate, duration } = projectData.settings;
    const width = dimensions.width;
    const height = dimensions.height;
    const fps = framerate;
    const totalFrames = Math.floor((duration / 1000) * fps);

    // Create canvas for rendering
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d') as any;

    // Spawn FFmpeg process
    const ffmpeg = spawn('ffmpeg', [
      '-y', // Overwrite output file
      '-f', 'rawvideo',
      '-pix_fmt', 'bgra',
      '-s', `${width}x${height}`,
      '-r', fps.toString(),
      '-i', '-', // Input from stdin
      '-c:v', 'libx264',
      '-preset', 'medium',
      '-pix_fmt', 'yuv420p',
      outputPath,
    ]);

    // Collect FFmpeg stderr for debugging
    let ffmpegOutput = '';
    ffmpeg.stderr.on('data', (data) => {
      ffmpegOutput += data.toString();
    });

    // Handle FFmpeg errors
    let ffmpegError: Error | null = null;
    ffmpeg.on('error', (err) => {
      console.error('FFmpeg process error:', err);
      ffmpegError = err;
    });

    ffmpeg.stdin.on('error', (err) => {
      console.error('FFmpeg stdin error:', err);
      ffmpegError = err;
    });

    let frameCount = 0;

    // Render each frame
    try {
      for (let frame = 0; frame < totalFrames; frame++) {
        // Check if FFmpeg process has errored
        if (ffmpegError) {
          throw new Error(`FFmpeg error: ${ffmpegError.message}`);
        }

        const currentTime = (frame / fps) * 1000; // Convert to milliseconds

        // Clear canvas
        ctx.fillStyle = projectData.settings.backgroundColor || '#000000';
        ctx.fillRect(0, 0, width, height);

        // Render all visible layers at current time
        this.renderFrame(ctx, projectData, currentTime, width, height);

        // Write frame to FFmpeg stdin
        const buffer = canvas.toBuffer('raw');

        // Check if stdin is writable
        if (!ffmpeg.stdin.writable) {
          throw new Error('FFmpeg stdin is not writable');
        }

        const success = ffmpeg.stdin.write(buffer);

        // If buffer is full, wait for drain
        if (!success) {
          await new Promise((resolve) => ffmpeg.stdin.once('drain', resolve));
        }

        frameCount++;

        // Update progress every 10 frames
        if (frameCount % 10 === 0) {
          const progress = 0.1 + (frameCount / totalFrames) * 0.9;
          await this.prisma.exportJob.update({
            where: { id: jobId },
            data: { progress },
          });
        }
      }
    } catch (error) {
      console.error('Error during frame rendering:', error);
      console.error('FFmpeg output:', ffmpegOutput);

      // Kill FFmpeg process
      if (!ffmpeg.killed) {
        ffmpeg.kill();
      }

      throw error;
    }

    // Close FFmpeg stdin
    ffmpeg.stdin.end();

    // Wait for FFmpeg to finish
    return new Promise((resolve, reject) => {
      ffmpeg.on('close', (code) => {
        if (code === 0) {
          console.log('FFmpeg completed successfully');
          console.log('Output file:', outputPath);
          resolve(outputPath);
        } else {
          console.error(`FFmpeg exited with code ${code}`);
          console.error('FFmpeg output:', ffmpegOutput);
          reject(new Error(`FFmpeg exited with code ${code}. Output: ${ffmpegOutput}`));
        }
      });

      ffmpeg.on('error', (err) => {
        console.error('FFmpeg error:', err);
        console.error('FFmpeg output:', ffmpegOutput);
        reject(err);
      });
    });
  }

  private renderFrame(
    ctx: CanvasRenderingContext2D,
    projectData: any,
    currentTime: number,
    canvasWidth: number,
    canvasHeight: number,
  ) {
    // Render each track's layers
    projectData.tracks.forEach((track: any) => {
      if (track.muted) return;

      track.clips.forEach((clip: any) => {
        // Check if clip is active at current time
        if (currentTime >= clip.startTime && currentTime < clip.startTime + clip.duration) {
          // Find the layer for this clip
          const layer = projectData.layers.find((l: any) => l.id === clip.layerId);

          if (!layer || !layer.visible) return;

          // Apply animation effects to get animated transform and opacity
          const animated = this.applyAnimationEffects(layer, layer.transform, currentTime);
          const { transform, opacity } = animated;

          // Skip rendering if scale is effectively zero (prevents canvas corruption)
          if (Math.abs(transform.scale.x) < 0.001 || Math.abs(transform.scale.y) < 0.001) {
            return; // Don't render invisible layers
          }

          // Save context
          ctx.save();
          ctx.globalAlpha = opacity;

          const centerX = canvasWidth / 2 + transform.position.x;
          const centerY = canvasHeight / 2 + transform.position.y;

          ctx.translate(centerX, centerY);
          ctx.rotate((transform.rotation * Math.PI) / 180);
          ctx.scale(transform.scale.x, transform.scale.y);

          // Render based on layer type
          switch (layer.type) {
            case 'shape':
              this.renderShapeLayer(ctx, layer);
              break;
            case 'text':
              this.renderTextLayer(ctx, layer, currentTime);
              break;
            case 'image':
            case 'video':
              // TODO: Load and render actual assets
              this.renderPlaceholder(ctx, layer);
              break;
          }

          ctx.restore();
        }
      });
    });
  }

  private renderShapeLayer(ctx: any, layer: any) {
    const width = layer.dimensions?.width || 200;
    const height = layer.dimensions?.height || 200;

    if (layer.fill) {
      ctx.fillStyle = `rgba(${layer.fill.r}, ${layer.fill.g}, ${layer.fill.b}, ${layer.fill.a})`;
    } else {
      ctx.fillStyle = '#ff0000';
    }

    const anchorOffsetX = width * layer.transform.anchor.x;
    const anchorOffsetY = height * layer.transform.anchor.y;

    switch (layer.shapeType) {
      case 'rectangle':
        ctx.fillRect(-anchorOffsetX, -anchorOffsetY, width, height);
        break;
      case 'ellipse':
        ctx.beginPath();
        ctx.ellipse(
          -anchorOffsetX + width / 2,
          -anchorOffsetY + height / 2,
          width / 2,
          height / 2,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        break;
      default:
        ctx.fillRect(-anchorOffsetX, -anchorOffsetY, width, height);
    }
  }

  /**
   * Check if layer has text-specific animation effects
   */
  private hasTextAnimations(layer: any): boolean {
    if (!layer.animations || layer.animations.length === 0) return false;

    const textAnimationTypes = ['typewriter', 'fadePerCharacter', 'slidePerWord', 'blurIn'];
    return layer.animations.some((anim: any) =>
      anim.enabled && textAnimationTypes.includes(anim.type)
    );
  }

  /**
   * Render text layer with character-level animations
   */
  private renderAnimatedTextLayer(ctx: any, layer: any, currentTime: number) {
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
    const currentTimeSec = currentTime / 1000; // Convert to seconds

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
            if (currentTimeSec < timing.startTime) {
              visible = false;
            }
          }
        }

        if (animData.type === 'fadePerCharacter' && animData.characterTimings) {
          const timing = animData.characterTimings.find(t => t.charIndex === index);
          if (timing) {
            if (currentTimeSec < timing.startTime) {
              charOpacity = 0;
            } else if (currentTimeSec >= timing.startTime && currentTimeSec <= timing.endTime) {
              // Fade in progress
              const progress = (currentTimeSec - timing.startTime) / (timing.endTime - timing.startTime);
              charOpacity *= progress;
            }
            // else: fully visible (charOpacity stays 1)
          }
        }

        if (animData.type === 'slidePerWord' && animData.wordTimings) {
          // Find which word this character belongs to
          const wordIndex = Math.floor(index / 5); // Rough approximation: ~5 chars per word
          const timing = animData.wordTimings[wordIndex];

          if (timing) {
            if (currentTimeSec < timing.startTime) {
              offsetX = timing.offset.x;
              offsetY = timing.offset.y;
              charOpacity = 0;
            } else if (currentTimeSec >= timing.startTime && currentTimeSec <= timing.endTime) {
              // Slide in progress
              const progress = (currentTimeSec - timing.startTime) / (timing.endTime - timing.startTime);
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
      ctx.fillStyle = color || '#FFFFFF';
      ctx.fillText(charInfo.char, charInfo.x + offsetX, charInfo.y + offsetY);
      ctx.restore();
    });
  }

  private renderTextLayer(ctx: any, layer: any, currentTime: number) {
    // Check if layer has text animations
    if (this.hasTextAnimations(layer)) {
      this.renderAnimatedTextLayer(ctx, layer, currentTime);
      return;
    }

    // Standard text rendering (no animations)
    const { content, fontSize, fontFamily, color, fontWeight, fontStyle, align, letterSpacing, lineHeight } = layer;

    ctx.font = `${fontStyle || 'normal'} ${fontWeight || 400} ${fontSize || 48}px ${fontFamily || 'Arial'}`;
    ctx.fillStyle = color || '#FFFFFF';
    ctx.textBaseline = 'middle';
    ctx.textAlign = align || 'center';

    // Apply letter spacing if specified
    if (letterSpacing && letterSpacing !== 0) {
      // Note: node-canvas may not support letterSpacing, but we'll try
      try {
        (ctx as any).letterSpacing = `${letterSpacing}px`;
      } catch (e) {
        // Silently ignore if not supported
      }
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
      try {
        (ctx as any).letterSpacing = '0px';
      } catch (e) {
        // Silently ignore if not supported
      }
    }
  }

  private renderPlaceholder(ctx: any, layer: any) {
    const width = 200;
    const height = 150;
    const anchorOffsetX = width * layer.transform.anchor.x;
    const anchorOffsetY = height * layer.transform.anchor.y;

    ctx.fillStyle = '#cccccc';
    ctx.fillRect(-anchorOffsetX, -anchorOffsetY, width, height);

    ctx.fillStyle = '#666666';
    ctx.font = '16px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(layer.type.toUpperCase(), -anchorOffsetX + width / 2, -anchorOffsetY + height / 2);
  }

  /**
   * Apply animation effects to a layer's transform at current time
   */
  private applyAnimationEffects(layer: any, baseTransform: any, currentTime: number): any {
    if (!layer.animations || layer.animations.length === 0) {
      return { transform: baseTransform, opacity: layer.opacity };
    }

    // Current time in seconds
    const currentTimeSec = currentTime / 1000;

    // Start with base transform values - deep clone to avoid mutations
    let animatedTransform = {
      position: { ...baseTransform.position },
      scale: { ...baseTransform.scale },
      rotation: baseTransform.rotation,
      anchor: { ...baseTransform.anchor },
    };
    let animatedOpacity = layer.opacity;

    // Apply each enabled effect
    layer.animations.forEach((effect: any) => {
      try {
        if (!effect.enabled) {
          return;
        }

        // Check if effect is active at current time
        const effectStart = effect.startTime || 0;
        const effectEnd = effectStart + (effect.duration || 1);

        if (currentTimeSec >= effectStart && currentTimeSec <= effectEnd) {
          // Compile effect to keyframes
          const compiled = compileEffect(effect, baseTransform, layer.dimensions);

          // Evaluate keyframes at current time
          if (compiled.position) {
            const pos = this.evaluateKeyframes(compiled.position, currentTimeSec);
            if (pos && typeof pos.x === 'number' && typeof pos.y === 'number') {
              animatedTransform.position = pos;
            }
          }
          if (compiled.scale) {
            const scale = this.evaluateKeyframes(compiled.scale, currentTimeSec);
            if (scale && typeof scale.x === 'number' && typeof scale.y === 'number') {
              animatedTransform.scale = scale;
            }
          }
          if (compiled.rotation) {
            const rotation = this.evaluateKeyframes(compiled.rotation, currentTimeSec);
            if (typeof rotation === 'number') {
              animatedTransform.rotation = rotation;
            } else if (rotation && typeof rotation.value === 'number') {
              animatedTransform.rotation = rotation.value;
            }
          }
          if (compiled.opacity) {
            const opacity = this.evaluateKeyframes(compiled.opacity, currentTimeSec);
            if (typeof opacity === 'number') {
              animatedOpacity = opacity;
            } else if (opacity && typeof opacity.value === 'number') {
              animatedOpacity = opacity.value;
            }
          }
        }
      } catch (error) {
        console.error(`[applyAnimationEffects] Error applying effect ${effect.type}:`, error);
        // Continue with other effects
      }
    });

    return { transform: animatedTransform, opacity: animatedOpacity };
  }

  /**
   * Evaluate keyframes at a specific time
   */
  private evaluateKeyframes(keyframes: any[], time: number): any {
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
    return this.interpolateValue(before.value, after.value, t);
  }

  /**
   * Interpolate between two values
   */
  private interpolateValue(a: any, b: any, t: number): any {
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
  }
}
