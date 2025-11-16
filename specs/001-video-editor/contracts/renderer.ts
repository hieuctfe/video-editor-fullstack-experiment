/**
 * Renderer Interface Contract
 *
 * This file defines the interface that all renderer adapters must implement.
 * It ensures that browser (WebGL) and Node (Canvas2D) adapters provide
 * identical APIs for rendering video frames.
 *
 * Location: packages/renderer/src/Renderer.ts
 */

import type { Layer, Project } from '@video-editor/core';

/**
 * Renderer configuration options
 */
export interface RendererOptions {
  /** Canvas width in pixels */
  width: number;

  /** Canvas height in pixels */
  height: number;

  /** Target frame rate (for timing calculations) */
  fps: number;

  /** Background color (null = transparent) */
  background?: { r: number; g: number; b: number; a: number } | null;

  /** Enable debug mode (logs, wireframes, etc.) */
  debug?: boolean;

  /** Pixel ratio for high-DPI displays (default 1) */
  pixelRatio?: number;
}

/**
 * Core renderer interface implemented by all adapters
 *
 * Usage pattern:
 * ```typescript
 * const renderer = createRenderer('webgl', options);
 * await renderer.initialize();
 *
 * for (let frame = 0; frame < totalFrames; frame++) {
 *   const t = frame / fps;
 *   renderer.beginFrame(t);
 *
 *   for (const layer of activeLayers) {
 *     await renderer.drawLayer(layer, t);
 *   }
 *
 *   renderer.endFrame();
 *   const imageData = await renderer.snapshot();
 *   // Process imageData (display or encode)
 * }
 *
 * renderer.destroy();
 * ```
 */
export interface Renderer {
  /**
   * Initialize renderer resources
   *
   * Must be called before any rendering operations.
   * Loads fonts, shaders, and allocates GPU/CPU resources.
   *
   * @throws {RendererError} If initialization fails
   */
  initialize(): Promise<void>;

  /**
   * Begin rendering a frame at time t
   *
   * Clears the canvas and prepares for drawing.
   * Must be called before drawLayer() calls for this frame.
   *
   * @param t - Current time in seconds
   */
  beginFrame(t: number): void;

  /**
   * Draw a single layer at time t
   *
   * Evaluates keyframes, applies transforms, renders content, and applies effects.
   * Layers are drawn in order (last layer on top).
   *
   * @param layer - Layer to draw (video, image, text, or shape)
   * @param t - Current time in seconds
   * @throws {RendererError} If layer rendering fails
   */
  drawLayer(layer: Layer, t: number): Promise<void>;

  /**
   * Finish rendering the current frame
   *
   * Completes any pending operations and finalizes the frame.
   * Must be called after all drawLayer() calls for this frame.
   */
  endFrame(): void;

  /**
   * Capture rendered frame as raw pixels
   *
   * Returns RGBA pixel data for the current frame.
   *
   * @returns Raw RGBA pixel data (width * height * 4 bytes)
   *          - Browser: ImageData object
   *          - Node: Uint8Array buffer
   */
  snapshot(): Promise<Uint8Array | ImageData>;

  /**
   * Update renderer configuration
   *
   * Allows changing size, background, or other options without recreating renderer.
   * Not all options may be changeable after initialization.
   *
   * @param options - Partial options to update
   */
  updateOptions(options: Partial<RendererOptions>): void;

  /**
   * Load a font for text rendering
   *
   * Must be called before rendering text layers that use this font.
   * Browser: Loads webfont via FontFace API
   * Node: Registers font file with canvas
   *
   * @param font - Font specification
   * @throws {RendererError} If font loading fails
   */
  loadFont(font: FontSpec): Promise<void>;

  /**
   * Release all renderer resources
   *
   * Frees GPU/CPU resources, unloads fonts, destroys canvas.
   * Renderer cannot be used after calling this.
   */
  destroy(): void;

  /**
   * Get current renderer stats (for debugging/monitoring)
   */
  getStats(): RendererStats;
}

/**
 * Font specification for loading
 */
export interface FontSpec {
  id: string;
  family: string;
  weight: number;
  style: 'normal' | 'italic';
  /** Browser: URL to webfont file */
  url?: string;
  /** Node: Local filesystem path */
  path?: string;
}

/**
 * Renderer performance and diagnostic statistics
 */
export interface RendererStats {
  /** Frames rendered since initialization */
  framesRendered: number;

  /** Average frame time in milliseconds */
  avgFrameTime: number;

  /** Peak frame time in milliseconds */
  peakFrameTime: number;

  /** Number of layers drawn in last frame */
  layersDrawn: number;

  /** Number of effects applied in last frame */
  effectsApplied: number;

  /** Memory usage estimate in bytes (if available) */
  memoryUsage?: number;

  /** Adapter-specific stats */
  adapterStats?: Record<string, any>;
}

/**
 * Factory function to create a renderer
 *
 * @param adapter - Adapter type ('webgl' for browser, 'canvas2d' for Node)
 * @param options - Renderer configuration
 * @returns Renderer instance
 */
export function createRenderer(
  adapter: 'webgl' | 'canvas2d',
  options: RendererOptions
): Renderer {
  // Implementation in packages/renderer/src/index.ts
  throw new Error('Factory not implemented - see packages/renderer');
}

/**
 * Renderer-specific errors
 */
export class RendererError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly cause?: Error
  ) {
    super(message);
    this.name = 'RendererError';
  }
}

/**
 * Error codes for renderer failures
 */
export enum RendererErrorCode {
  INITIALIZATION_FAILED = 'INITIALIZATION_FAILED',
  FONT_LOAD_FAILED = 'FONT_LOAD_FAILED',
  ASSET_LOAD_FAILED = 'ASSET_LOAD_FAILED',
  RENDER_FAILED = 'RENDER_FAILED',
  EFFECT_FAILED = 'EFFECT_FAILED',
  INVALID_LAYER = 'INVALID_LAYER',
  INVALID_OPTIONS = 'INVALID_OPTIONS',
}

/**
 * Adapter-specific implementation details
 *
 * These interfaces are NOT part of the public Renderer contract,
 * but document the expected adapter implementation.
 */

/**
 * WebGL adapter implementation notes:
 *
 * - Uses PixiJS for rendering pipeline
 * - Shaders loaded from packages/shaders
 * - Text rendered with PIXI.Text or canvas + texture upload
 * - Effects applied via PixiJS filters
 * - Returns ImageData via canvas.getContext('2d').getImageData()
 */

/**
 * Canvas2D adapter implementation notes:
 *
 * - Uses skia-canvas for rendering
 * - Text rendered with context.fillText()
 * - Effects implemented via CPU convolution and pixel manipulation
 * - Returns Uint8Array from canvas.toBuffer('raw')
 * - Must match WebGL output (visual regression tested)
 */

/**
 * Testing contract:
 *
 * All adapters must pass:
 * 1. Unit tests for individual methods
 * 2. Integration tests rendering sample projects
 * 3. Visual regression tests comparing adapters (SSIM >= 0.95)
 * 4. Performance tests meeting success criteria (SC-002, SC-003)
 */

/**
 * Example usage in web app:
 *
 * ```typescript
 * // apps/web/components/canvas/PreviewCanvas.tsx
 * import { createRenderer } from '@video-editor/renderer';
 *
 * const renderer = createRenderer('webgl', {
 *   width: 1920,
 *   height: 1080,
 *   fps: 30,
 * });
 *
 * await renderer.initialize();
 *
 * // Render frame at current playhead position
 * const renderFrame = async (t: number) => {
 *   renderer.beginFrame(t);
 *
 *   const activeLayers = getActiveLayersAtTime(project, t);
 *   for (const layer of activeLayers) {
 *     await renderer.drawLayer(layer, t);
 *   }
 *
 *   renderer.endFrame();
 *   // Browser displays directly, no snapshot needed
 * };
 * ```
 */

/**
 * Example usage in worker:
 *
 * ```typescript
 * // apps/worker/src/render/FrameRenderer.ts
 * import { createRenderer } from '@video-editor/renderer';
 *
 * const renderer = createRenderer('canvas2d', {
 *   width: 1920,
 *   height: 1080,
 *   fps: 30,
 * });
 *
 * await renderer.initialize();
 *
 * const frames: Uint8Array[] = [];
 *
 * for (let frame = 0; frame < totalFrames; frame++) {
 *   const t = frame / fps;
 *
 *   renderer.beginFrame(t);
 *
 *   const activeLayers = getActiveLayersAtTime(project, t);
 *   for (const layer of activeLayers) {
 *     await renderer.drawLayer(layer, t);
 *   }
 *
 *   renderer.endFrame();
 *
 *   const pixels = await renderer.snapshot();
 *   frames.push(pixels as Uint8Array);
 * }
 *
 * // Pipe frames to FFmpeg for encoding
 * await encodeVideo(frames, outputPath);
 * ```
 */
