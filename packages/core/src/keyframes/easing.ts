/**
 * Easing functions for keyframe animation
 * Provides timing functions for smooth motion
 */

import type { Easing, CubicBezier } from '../schema/types';

import { clamp } from './interpolation';

/**
 * Linear easing (no easing)
 */
export function linear(t: number): number {
  return t;
}

/**
 * Ease-in (accelerating from zero velocity)
 */
export function easeIn(t: number): number {
  return t * t;
}

/**
 * Ease-out (decelerating to zero velocity)
 */
export function easeOut(t: number): number {
  return t * (2 - t);
}

/**
 * Ease-in-out (accelerating then decelerating)
 */
export function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

/**
 * Cubic bezier easing
 * Implementation based on WebKit cubic bezier solver
 * @param t Time value (0-1)
 * @param points Cubic bezier control points
 * @returns Eased value
 */
export function cubicBezier(t: number, points: CubicBezier): number {
  const { x1, y1, x2, y2 } = points;

  // Clamp input
  t = clamp(t, 0, 1);

  // Use Newton-Raphson method to find x value for given t
  const epsilon = 1e-6;
  let x = t;

  // Newton-Raphson iterations
  for (let i = 0; i < 8; i++) {
    const fx = sampleCubicBezierX(x, x1, x2) - t;
    if (Math.abs(fx) < epsilon) break;

    const dx = sampleCubicBezierDerivativeX(x, x1, x2);
    if (Math.abs(dx) < epsilon) break;

    x = x - fx / dx;
  }

  // Calculate y value
  return sampleCubicBezierY(x, y1, y2);
}

/**
 * Sample cubic bezier curve at x
 */
function sampleCubicBezierX(t: number, x1: number, x2: number): number {
  return ((1 - t) ** 3) * 0 + 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t ** 2 * x2 + t ** 3 * 1;
}

/**
 * Sample cubic bezier curve at y
 */
function sampleCubicBezierY(t: number, y1: number, y2: number): number {
  return ((1 - t) ** 3) * 0 + 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t ** 2 * y2 + t ** 3 * 1;
}

/**
 * Calculate derivative of cubic bezier curve at x
 */
function sampleCubicBezierDerivativeX(t: number, x1: number, x2: number): number {
  return (
    3 * (1 - t) ** 2 * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t ** 2 * (1 - x2)
  );
}

/**
 * Apply easing function to a time value
 * @param t Time value (0-1)
 * @param easing Easing configuration
 * @returns Eased time value
 */
export function applyEasing(t: number, easing: Easing): number {
  t = clamp(t, 0, 1);

  switch (easing.type) {
    case 'linear':
      return linear(t);
    case 'ease-in':
      return easeIn(t);
    case 'ease-out':
      return easeOut(t);
    case 'ease-in-out':
      return easeInOut(t);
    case 'cubic-bezier':
      return cubicBezier(t, easing.points);
    default:
      return linear(t);
  }
}

/**
 * Common easing presets
 */
export const EASING_PRESETS = {
  linear: { type: 'linear' as const },
  easeIn: { type: 'ease-in' as const },
  easeOut: { type: 'ease-out' as const },
  easeInOut: { type: 'ease-in-out' as const },
  // Custom cubic bezier presets
  easeInQuad: { type: 'cubic-bezier' as const, points: { x1: 0.55, y1: 0.085, x2: 0.68, y2: 0.53 } },
  easeOutQuad: { type: 'cubic-bezier' as const, points: { x1: 0.25, y1: 0.46, x2: 0.45, y2: 0.94 } },
  easeInOutQuad: { type: 'cubic-bezier' as const, points: { x1: 0.455, y1: 0.03, x2: 0.515, y2: 0.955 } },
  easeInCubic: { type: 'cubic-bezier' as const, points: { x1: 0.55, y1: 0.055, x2: 0.675, y2: 0.19 } },
  easeOutCubic: { type: 'cubic-bezier' as const, points: { x1: 0.215, y1: 0.61, x2: 0.355, y2: 1 } },
  easeInOutCubic: { type: 'cubic-bezier' as const, points: { x1: 0.645, y1: 0.045, x2: 0.355, y2: 1 } },
};
