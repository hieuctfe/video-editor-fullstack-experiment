/**
 * Core Renderer interface
 * Abstract interface for single-source rendering
 */

import type { Layer } from '@video-editor/core';

import type { RendererStats } from './types';

/**
 * Main renderer interface
 * Implemented by both WebGL (PixiJS) and Node (skia-canvas) renderers
 */
export interface Renderer {
  /**
   * Initialize the renderer
   */
  initialize(): Promise<void>;

  /**
   * Begin a new frame at the specified time
   * @param time Current time in milliseconds
   */
  beginFrame(time: number): void;

  /**
   * Draw a single layer
   * @param layer Layer to render
   */
  drawLayer(layer: Layer): void;

  /**
   * End the current frame and flush to output
   */
  endFrame(): void;

  /**
   * Capture the current frame as a Buffer (Node) or ImageData (Web)
   * @returns Frame data
   */
  snapshot(): Promise<Buffer | ImageData>;

  /**
   * Get renderer statistics
   * @returns Stats object with performance metrics
   */
  getStats(): RendererStats;

  /**
   * Resize the render canvas
   * @param width New width
   * @param height New height
   */
  resize(width: number, height: number): void;

  /**
   * Clear the canvas
   */
  clear(): void;

  /**
   * Destroy the renderer and free resources
   */
  destroy(): void;
}
