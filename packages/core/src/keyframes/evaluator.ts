/**
 * Keyframe evaluator
 * Evaluates keyframed values at a specific time
 */

import type { Keyframe, AnimatedProperty } from '../schema/transform';
import type { Timestamp, Vec2, RGBAColor } from '../schema/types';

import { applyEasing } from './easing';
import { lerpNumber, lerpVec2, lerpColor, normalize } from './interpolation';

/**
 * Find the two keyframes that surround a given time
 * @param keyframes Array of keyframes
 * @param time Target time
 * @returns Tuple of [beforeKeyframe, afterKeyframe] or null if no surrounding keyframes
 */
function findSurroundingKeyframes<T>(
  keyframes: Keyframe<T>[],
  time: Timestamp
): [Keyframe<T>, Keyframe<T>] | null {
  if (keyframes.length === 0) return null;
  if (keyframes.length === 1) return [keyframes[0], keyframes[0]];

  // Find the keyframe before and after the target time
  let before: Keyframe<T> | null = null;
  let after: Keyframe<T> | null = null;

  for (let i = 0; i < keyframes.length; i++) {
    const kf = keyframes[i];

    if (kf.time <= time) {
      before = kf;
    }

    if (kf.time >= time && !after) {
      after = kf;
      break;
    }
  }

  // Handle edge cases
  if (!before && after) return [after, after];
  if (before && !after) return [before, before];
  if (!before || !after) return null;

  return [before, after];
}

/**
 * Interpolate between two values based on a type
 * @param a Start value
 * @param b End value
 * @param t Interpolation factor (0-1)
 * @returns Interpolated value
 */
function interpolate<T>(a: T, b: T, t: number): T {
  // Number interpolation
  if (typeof a === 'number' && typeof b === 'number') {
    return lerpNumber(a, b, t) as T;
  }

  // Vec2 interpolation
  if (
    typeof a === 'object' &&
    a !== null &&
    'x' in a &&
    'y' in a &&
    typeof b === 'object' &&
    b !== null &&
    'x' in b &&
    'y' in b
  ) {
    const vec2A = a as unknown as Vec2;
    const vec2B = b as unknown as Vec2;
    return lerpVec2(vec2A, vec2B, t) as T;
  }

  // RGBAColor interpolation
  if (
    typeof a === 'object' &&
    a !== null &&
    'r' in a &&
    'g' in a &&
    'b' in a &&
    'a' in a &&
    typeof b === 'object' &&
    b !== null &&
    'r' in b &&
    'g' in b &&
    'b' in b &&
    'a' in b
  ) {
    const colorA = a as unknown as RGBAColor;
    const colorB = b as unknown as RGBAColor;
    return lerpColor(colorA, colorB, t) as T;
  }

  // Default: return the before value (no interpolation)
  return t < 0.5 ? a : b;
}

/**
 * Evaluate an animated property at a specific time
 * @param property Animated property with keyframes
 * @param time Target time
 * @returns Evaluated value at the specified time
 */
export function evaluateAt<T>(
  property: T | AnimatedProperty<T>,
  time: Timestamp
): T {
  // If not animated, return the static value
  if (
    typeof property !== 'object' ||
    property === null ||
    !('keyframes' in property)
  ) {
    return property;
  }

  const { keyframes } = property;

  // No keyframes: return default value
  if (keyframes.length === 0) {
    throw new Error('AnimatedProperty must have at least one keyframe');
  }

  // Single keyframe: return its value
  if (keyframes.length === 1) {
    return keyframes[0].value;
  }

  // Find surrounding keyframes
  const surrounding = findSurroundingKeyframes(keyframes, time);
  if (!surrounding) {
    throw new Error('No surrounding keyframes found');
  }

  const [before, after] = surrounding;

  // If same keyframe, return its value
  if (before === after) {
    return before.value;
  }

  // Calculate normalized time between keyframes
  const t = normalize(time, before.time, after.time);

  // Apply easing function
  const easedT = applyEasing(t, before.easing);

  // Interpolate between values
  return interpolate(before.value, after.value, easedT);
}

/**
 * Helper to check if a property is animated
 */
export function isAnimated<T>(
  property: T | AnimatedProperty<T>
): property is AnimatedProperty<T> {
  return (
    typeof property === 'object' &&
    property !== null &&
    'keyframes' in property &&
    Array.isArray((property).keyframes)
  );
}
