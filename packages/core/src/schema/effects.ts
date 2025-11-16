/**
 * Effect type definitions
 * Defines visual effects that can be applied to layers
 */

import type { HexColor, RGBAColor, Vec2 } from './types';

/**
 * Base effect properties
 */
export interface BaseEffect {
  id: string;
  enabled: boolean;
}

/**
 * Drop shadow effect
 */
export interface DropShadowEffect extends BaseEffect {
  type: 'drop-shadow';
  color: RGBAColor;
  offset: Vec2;
  blur: number;
  spread: number;
}

/**
 * Blur effect
 */
export interface BlurEffect extends BaseEffect {
  type: 'blur';
  radius: number; // pixels
  quality: 'low' | 'medium' | 'high';
}

/**
 * Glow effect
 */
export interface GlowEffect extends BaseEffect {
  type: 'glow';
  color: RGBAColor;
  strength: number; // 0-1
  quality: 'low' | 'medium' | 'high';
}

/**
 * Color matrix effect for color grading
 */
export interface ColorMatrixEffect extends BaseEffect {
  type: 'color-matrix';
  matrix: number[]; // 5x4 color matrix (20 values)
}

/**
 * Predefined color adjustment effect
 */
export interface ColorAdjustEffect extends BaseEffect {
  type: 'color-adjust';
  brightness: number; // -1 to 1
  contrast: number; // -1 to 1
  saturation: number; // -1 to 1
  hue: number; // 0 to 360 degrees
}

/**
 * Chroma key (green screen) effect
 */
export interface ChromaKeyEffect extends BaseEffect {
  type: 'chroma-key';
  keyColor: HexColor;
  tolerance: number; // 0-1
  softness: number; // 0-1
}

/**
 * Vignette effect
 */
export interface VignetteEffect extends BaseEffect {
  type: 'vignette';
  intensity: number; // 0-1
  radius: number; // 0-1
}

/**
 * Pixelate effect
 */
export interface PixelateEffect extends BaseEffect {
  type: 'pixelate';
  size: number; // pixel block size
}

/**
 * Noise effect
 */
export interface NoiseEffect extends BaseEffect {
  type: 'noise';
  intensity: number; // 0-1
  seed: number;
}

/**
 * Union type for all effect types
 */
export type Effect =
  | DropShadowEffect
  | BlurEffect
  | GlowEffect
  | ColorMatrixEffect
  | ColorAdjustEffect
  | ChromaKeyEffect
  | VignetteEffect
  | PixelateEffect
  | NoiseEffect;

/**
 * Effect type discriminator
 */
export type EffectType = Effect['type'];
