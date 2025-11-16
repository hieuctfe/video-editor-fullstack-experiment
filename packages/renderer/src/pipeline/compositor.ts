/**
 * Layer compositing logic
 */

import type { BlendMode } from '@video-editor/core';

/**
 * Composite layers with blend modes
 * This is a placeholder - actual implementation in WebGL/Canvas2D renderers
 */
export function compositeLayer(
  _target: any,
  _source: any,
  _blendMode: BlendMode,
  _opacity: number
): void {
  // Implementation in renderer adapters
  throw new Error('compositeLayer must be implemented by renderer adapter');
}

/**
 * Apply blend mode
 */
export function getBlendModeGL(blendMode: BlendMode): number {
  // WebGL blend mode constants - implemented in WebGL renderer
  const modes: Record<BlendMode, number> = {
    'normal': 0,
    'multiply': 1,
    'screen': 2,
    'overlay': 3,
    'darken': 4,
    'lighten': 5,
    'color-dodge': 6,
    'color-burn': 7,
    'hard-light': 8,
    'soft-light': 9,
    'difference': 10,
    'exclusion': 11,
    'add': 12,
  };
  return modes[blendMode] || 0;
}
