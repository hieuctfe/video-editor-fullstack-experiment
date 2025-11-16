/**
 * Transform and keyframe definitions
 * Defines spatial transformations and keyframe animation
 */

import type { Vec2, Timestamp , Easing } from './types';

/**
 * 2D transformation matrix
 */
export interface Transform {
  position: Vec2;
  scale: Vec2;
  rotation: number; // degrees
  anchor: Vec2; // 0-1 normalized, default {x: 0.5, y: 0.5}
  skew?: Vec2;
}

/**
 * Keyframe for any animatable value
 */
export interface Keyframe<T> {
  time: Timestamp;
  value: T;
  easing: Easing;
}

/**
 * Animatable properties with keyframes
 */
export interface AnimatedProperty<T> {
  keyframes: Keyframe<T>[];
}

/**
 * Transform with optional keyframe animation
 */
export interface AnimatedTransform {
  position: Vec2 | AnimatedProperty<Vec2>;
  scale: Vec2 | AnimatedProperty<Vec2>;
  rotation: number | AnimatedProperty<number>;
  anchor: Vec2;
  skew?: Vec2 | AnimatedProperty<Vec2>;
}

/**
 * Type guard to check if a property is animated
 */
export function isAnimatedProperty<T>(
  value: T | AnimatedProperty<T>
): value is AnimatedProperty<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'keyframes' in value &&
    Array.isArray((value).keyframes)
  );
}

/**
 * Helper to create a static (non-animated) value
 */
export function staticValue<T>(value: T): T {
  return value;
}

/**
 * Helper to create an animated value with keyframes
 */
export function animatedValue<T>(keyframes: Keyframe<T>[]): AnimatedProperty<T> {
  return { keyframes };
}

/**
 * Default transform values
 */
export const DEFAULT_TRANSFORM: Transform = {
  position: { x: 0, y: 0 },
  scale: { x: 1, y: 1 },
  rotation: 0,
  anchor: { x: 0.5, y: 0.5 },
};
