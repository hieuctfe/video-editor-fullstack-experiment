/**
 * Renderer type definitions
 */

import type { Dimensions } from '@video-editor/core';

/**
 * Renderer type
 */
export type RendererType = 'webgl' | 'canvas2d';

/**
 * Renderer initialization options
 */
export interface RendererOptions {
  type: RendererType;
  dimensions: Dimensions;
  backgroundColor: string;
  antialias?: boolean;
  transparent?: boolean;
  preserveDrawingBuffer?: boolean; // For snapshot capture
  powerPreference?: 'high-performance' | 'low-power' | 'default';
}

/**
 * Renderer performance statistics
 */
export interface RendererStats {
  fps: number;
  frameTime: number; // milliseconds
  drawCalls: number;
  layersRendered: number;
  textureMemory: number; // bytes
  bufferMemory: number; // bytes
}

/**
 * Font specification for text rendering
 */
export interface FontSpec {
  family: string;
  weight: number | 'normal' | 'bold';
  style: 'normal' | 'italic' | 'oblique';
  url?: string; // URL to font file
}

/**
 * Render context type
 */
export type RenderContext = 
  | WebGLRenderingContext 
  | CanvasRenderingContext2D 
  | any; // 'any' for Node canvas context
