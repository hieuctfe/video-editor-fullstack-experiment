/**
 * Interpolation functions for keyframe animation
 * Provides lerp (linear interpolation) for different value types
 */

import type { Vec2, RGBAColor } from '../schema/types';

/**
 * Linear interpolation between two numbers
 * @param a Start value
 * @param b End value
 * @param t Interpolation factor (0-1)
 * @returns Interpolated value
 */
export function lerpNumber(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Linear interpolation between two Vec2 values
 * @param a Start vector
 * @param b End vector
 * @param t Interpolation factor (0-1)
 * @returns Interpolated vector
 */
export function lerpVec2(a: Vec2, b: Vec2, t: number): Vec2 {
  return {
    x: lerpNumber(a.x, b.x, t),
    y: lerpNumber(a.y, b.y, t),
  };
}

/**
 * Linear interpolation between two RGBA colors
 * @param a Start color
 * @param b End color
 * @param t Interpolation factor (0-1)
 * @returns Interpolated color
 */
export function lerpColor(a: RGBAColor, b: RGBAColor, t: number): RGBAColor {
  return {
    r: Math.round(lerpNumber(a.r, b.r, t)),
    g: Math.round(lerpNumber(a.g, b.g, t)),
    b: Math.round(lerpNumber(a.b, b.b, t)),
    a: lerpNumber(a.a, b.a, t),
  };
}

/**
 * Clamp a value between min and max
 * @param value Value to clamp
 * @param min Minimum value
 * @param max Maximum value
 * @returns Clamped value
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Normalize a value from range [min, max] to [0, 1]
 * @param value Value to normalize
 * @param min Minimum value
 * @param max Maximum value
 * @returns Normalized value
 */
export function normalize(value: number, min: number, max: number): number {
  if (max === min) return 0;
  return (value - min) / (max - min);
}

/**
 * Remap a value from one range to another
 * @param value Value to remap
 * @param inMin Input range minimum
 * @param inMax Input range maximum
 * @param outMin Output range minimum
 * @param outMax Output range maximum
 * @returns Remapped value
 */
export function remap(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  const t = normalize(value, inMin, inMax);
  return lerpNumber(outMin, outMax, t);
}
