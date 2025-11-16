/**
 * Layer type definitions
 * Defines renderable layer types: Video, Image, Text, Shape
 */

import type { Effect } from './effects';
import type { Transform } from './transform';
import type { UUID, Timestamp, HexColor, RGBAColor, Vec2, Rect } from './types';
import type { AnimationEffect } from './animations';

/**
 * Base properties shared by all layers
 */
export interface BaseLayer {
  id: UUID;
  name: string;
  visible: boolean;
  locked: boolean;
  opacity: number; // 0-1
  blendMode: BlendMode;
  transform: Transform;
  effects: Effect[];
  animations?: AnimationEffect[]; // Animation effects (fade, slide, scale, etc.)
  startTime: Timestamp;
  duration: Timestamp;
}

/**
 * Blend modes for layer compositing
 */
export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'color-dodge'
  | 'color-burn'
  | 'hard-light'
  | 'soft-light'
  | 'difference'
  | 'exclusion'
  | 'add';

/**
 * Video layer
 */
export interface VideoLayer extends BaseLayer {
  type: 'video';
  assetId: UUID;
  trimStart: Timestamp;
  trimEnd: Timestamp;
  playbackSpeed: number;
  volume: number; // 0-1
  chromaKey?: {
    color: HexColor;
    tolerance: number; // 0-1
    softness: number; // 0-1
  };
}

/**
 * Image layer
 */
export interface ImageLayer extends BaseLayer {
  type: 'image';
  assetId: UUID;
}

/**
 * Text alignment options
 */
export type TextAlign = 'left' | 'center' | 'right' | 'justify';

/**
 * Text vertical alignment
 */
export type TextVerticalAlign = 'top' | 'middle' | 'bottom';

/**
 * Text layer
 */
export interface TextLayer extends BaseLayer {
  type: 'text';
  content: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number | 'normal' | 'bold';
  fontStyle: 'normal' | 'italic';
  color: HexColor;
  align: TextAlign;
  verticalAlign: TextVerticalAlign;
  lineHeight: number;
  letterSpacing: number;
  stroke?: {
    color: HexColor;
    width: number;
  };
  textShadow?: {
    color: HexColor;
    offset: Vec2;
    blur: number;
  };
  bounds?: Rect; // Optional bounding box for text wrapping
}

/**
 * Shape types
 */
export type ShapeType = 'rectangle' | 'ellipse' | 'polygon' | 'star' | 'line';

/**
 * Shape layer
 */
export interface ShapeLayer extends BaseLayer {
  type: 'shape';
  shapeType: ShapeType;
  fill?: RGBAColor;
  stroke?: {
    color: RGBAColor;
    width: number;
  };
  // Shape-specific properties
  dimensions: {
    width: number;
    height: number;
  };
  // For polygon and star
  points?: number;
  // For star
  innerRadius?: number;
  // For line
  linePoints?: Vec2[];
  cornerRadius?: number; // For rounded rectangles
}

/**
 * Union type for all layer types
 */
export type Layer = VideoLayer | ImageLayer | TextLayer | ShapeLayer;
