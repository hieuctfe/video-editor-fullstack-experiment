/**
 * @video-editor/renderer
 *
 * Single-source rendering engine with WebGL and Node adapters
 */

// Core exports
export * from './Renderer';
export * from './types';
export * from './errors';

// Pipeline exports
export * from './pipeline/transform';
export * from './pipeline/compositor';

// Effect exports
export * from './effects';

// Font exports
export * from './fonts/FontRegistry';

// Text exports
export * from './text/layout';

// Adapter imports
import { NodeRenderer } from './adapters/node/NodeRenderer';
import { WebGLRenderer } from './adapters/webgl/WebGLRenderer';
import { RendererInitializationError } from './errors';
import type { Renderer } from './Renderer';
import type { RendererOptions } from './types';

/**
 * Create a renderer instance
 * @param options Renderer configuration
 * @returns Renderer instance
 */
export function createRenderer(options: RendererOptions): Renderer {
  switch (options.type) {
    case 'webgl':
      return new WebGLRenderer(options);
    case 'canvas2d':
      return new NodeRenderer(options);
    default:
      throw new RendererInitializationError('Unknown renderer type: ' + options.type);
  }
}
