/**
 * Zod validation schemas for all core types
 */

import { z } from 'zod';

/**
 * UUID schema
 */
export const UUIDSchema = z.string().uuid();

/**
 * Timestamp schema (positive number)
 */
export const TimestampSchema = z.number().nonnegative();

/**
 * Hex color schema
 */
export const HexColorSchema = z.string().regex(/^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/);

/**
 * RGBA color schema
 */
export const RGBAColorSchema = z.object({
  r: z.number().min(0).max(255),
  g: z.number().min(0).max(255),
  b: z.number().min(0).max(255),
  a: z.number().min(0).max(1),
});

/**
 * Vec2 schema
 */
export const Vec2Schema = z.object({
  x: z.number(),
  y: z.number(),
});

/**
 * Rect schema
 */
export const RectSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
});

/**
 * Easing schemas
 */
export const CubicBezierSchema = z.object({
  x1: z.number(),
  y1: z.number(),
  x2: z.number(),
  y2: z.number(),
});

export const EasingSchema = z.union([
  z.object({ type: z.literal('linear') }),
  z.object({ type: z.literal('ease-in') }),
  z.object({ type: z.literal('ease-out') }),
  z.object({ type: z.literal('ease-in-out') }),
  z.object({ type: z.literal('cubic-bezier'), points: CubicBezierSchema }),
]);

/**
 * Transform schema
 */
export const TransformSchema = z.object({
  position: Vec2Schema,
  scale: Vec2Schema,
  rotation: z.number(),
  anchor: Vec2Schema,
  skew: Vec2Schema.optional(),
});

/**
 * Keyframe schema
 */
export function createKeyframeSchema<T extends z.ZodTypeAny>(valueSchema: T) {
  return z.object({
    time: TimestampSchema,
    value: valueSchema,
    easing: EasingSchema,
  });
}

/**
 * Animated property schema
 */
export function createAnimatedPropertySchema<T extends z.ZodTypeAny>(valueSchema: T) {
  return z.object({
    keyframes: z.array(createKeyframeSchema(valueSchema)),
  });
}

/**
 * Effect schemas
 */
const BaseEffectSchema = z.object({
  id: z.string(),
  enabled: z.boolean(),
});

export const DropShadowEffectSchema = BaseEffectSchema.extend({
  type: z.literal('drop-shadow'),
  color: RGBAColorSchema,
  offset: Vec2Schema,
  blur: z.number().nonnegative(),
  spread: z.number().nonnegative(),
});

export const BlurEffectSchema = BaseEffectSchema.extend({
  type: z.literal('blur'),
  radius: z.number().positive(),
  quality: z.enum(['low', 'medium', 'high']),
});

export const GlowEffectSchema = BaseEffectSchema.extend({
  type: z.literal('glow'),
  color: RGBAColorSchema,
  strength: z.number().min(0).max(1),
  quality: z.enum(['low', 'medium', 'high']),
});

export const ColorMatrixEffectSchema = BaseEffectSchema.extend({
  type: z.literal('color-matrix'),
  matrix: z.array(z.number()).length(20),
});

export const ColorAdjustEffectSchema = BaseEffectSchema.extend({
  type: z.literal('color-adjust'),
  brightness: z.number().min(-1).max(1),
  contrast: z.number().min(-1).max(1),
  saturation: z.number().min(-1).max(1),
  hue: z.number().min(0).max(360),
});

export const ChromaKeyEffectSchema = BaseEffectSchema.extend({
  type: z.literal('chroma-key'),
  keyColor: HexColorSchema,
  tolerance: z.number().min(0).max(1),
  softness: z.number().min(0).max(1),
});

export const VignetteEffectSchema = BaseEffectSchema.extend({
  type: z.literal('vignette'),
  intensity: z.number().min(0).max(1),
  radius: z.number().min(0).max(1),
});

export const PixelateEffectSchema = BaseEffectSchema.extend({
  type: z.literal('pixelate'),
  size: z.number().positive(),
});

export const NoiseEffectSchema = BaseEffectSchema.extend({
  type: z.literal('noise'),
  intensity: z.number().min(0).max(1),
  seed: z.number(),
});

export const EffectSchema = z.discriminatedUnion('type', [
  DropShadowEffectSchema,
  BlurEffectSchema,
  GlowEffectSchema,
  ColorMatrixEffectSchema,
  ColorAdjustEffectSchema,
  ChromaKeyEffectSchema,
  VignetteEffectSchema,
  PixelateEffectSchema,
  NoiseEffectSchema,
]);

/**
 * Layer schemas
 */
export const BlendModeSchema = z.enum([
  'normal',
  'multiply',
  'screen',
  'overlay',
  'darken',
  'lighten',
  'color-dodge',
  'color-burn',
  'hard-light',
  'soft-light',
  'difference',
  'exclusion',
  'add',
]);

const BaseLayerSchema = z.object({
  id: UUIDSchema,
  name: z.string(),
  visible: z.boolean(),
  locked: z.boolean(),
  opacity: z.number().min(0).max(1),
  blendMode: BlendModeSchema,
  transform: TransformSchema,
  effects: z.array(EffectSchema),
  startTime: TimestampSchema,
  duration: TimestampSchema,
});

export const VideoLayerSchema = BaseLayerSchema.extend({
  type: z.literal('video'),
  assetId: UUIDSchema,
  trimStart: TimestampSchema,
  trimEnd: TimestampSchema,
  playbackSpeed: z.number().positive(),
  volume: z.number().min(0).max(1),
  chromaKey: z
    .object({
      color: HexColorSchema,
      tolerance: z.number().min(0).max(1),
      softness: z.number().min(0).max(1),
    })
    .optional(),
});

export const ImageLayerSchema = BaseLayerSchema.extend({
  type: z.literal('image'),
  assetId: UUIDSchema,
});

export const TextLayerSchema = BaseLayerSchema.extend({
  type: z.literal('text'),
  content: z.string(),
  fontFamily: z.string(),
  fontSize: z.number().positive(),
  fontWeight: z.union([z.number(), z.enum(['normal', 'bold'])]),
  fontStyle: z.enum(['normal', 'italic']),
  color: HexColorSchema,
  align: z.enum(['left', 'center', 'right', 'justify']),
  verticalAlign: z.enum(['top', 'middle', 'bottom']),
  lineHeight: z.number().positive(),
  letterSpacing: z.number(),
  stroke: z
    .object({
      color: HexColorSchema,
      width: z.number().nonnegative(),
    })
    .optional(),
  textShadow: z
    .object({
      color: HexColorSchema,
      offset: Vec2Schema,
      blur: z.number().nonnegative(),
    })
    .optional(),
  bounds: RectSchema.optional(),
});

export const ShapeLayerSchema = BaseLayerSchema.extend({
  type: z.literal('shape'),
  shapeType: z.enum(['rectangle', 'ellipse', 'polygon', 'star', 'line']),
  fill: RGBAColorSchema.optional(),
  stroke: z
    .object({
      color: RGBAColorSchema,
      width: z.number().positive(),
    })
    .optional(),
  dimensions: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
  }),
  points: z.number().optional(),
  innerRadius: z.number().optional(),
  linePoints: z.array(Vec2Schema).optional(),
  cornerRadius: z.number().optional(),
});

export const LayerSchema = z.discriminatedUnion('type', [
  VideoLayerSchema,
  ImageLayerSchema,
  TextLayerSchema,
  ShapeLayerSchema,
]);

/**
 * Clip schemas
 */
export const VideoClipSchema = z.object({
  type: z.literal('video'),
  id: UUIDSchema,
  assetId: UUIDSchema,
  startTime: TimestampSchema,
  duration: TimestampSchema,
  trimStart: TimestampSchema,
  trimEnd: TimestampSchema,
  playbackSpeed: z.number().positive(),
});

export const ImageClipSchema = z.object({
  type: z.literal('image'),
  id: UUIDSchema,
  assetId: UUIDSchema,
  startTime: TimestampSchema,
  duration: TimestampSchema,
});

export const AudioClipSchema = z.object({
  type: z.literal('audio'),
  id: UUIDSchema,
  assetId: UUIDSchema,
  startTime: TimestampSchema,
  duration: TimestampSchema,
  trimStart: TimestampSchema,
  trimEnd: TimestampSchema,
  volume: z.number().min(0).max(1),
  fadeIn: TimestampSchema.optional(),
  fadeOut: TimestampSchema.optional(),
});

export const ClipSchema = z.discriminatedUnion('type', [
  VideoClipSchema,
  ImageClipSchema,
  AudioClipSchema,
]);

/**
 * Track schema
 */
export const TrackSchema = z.object({
  id: UUIDSchema,
  type: z.enum(['video', 'audio']),
  name: z.string(),
  clips: z.array(ClipSchema),
  muted: z.boolean(),
  locked: z.boolean(),
  opacity: z.number().min(0).max(1).optional(),
});

/**
 * Project schema
 */
export const DimensionsSchema = z.object({
  width: z.number().positive(),
  height: z.number().positive(),
});

export const ProjectSettingsSchema = z.object({
  dimensions: DimensionsSchema,
  framerate: z.number().positive(),
  duration: TimestampSchema,
  backgroundColor: HexColorSchema,
});

export const ProjectSchema = z.object({
  id: UUIDSchema,
  name: z.string().min(1),
  settings: ProjectSettingsSchema,
  tracks: z.array(TrackSchema),
  createdAt: TimestampSchema,
  updatedAt: TimestampSchema,
  version: z.string(),
});

/**
 * Asset schemas
 */
const BaseAssetSchema = z.object({
  id: UUIDSchema,
  name: z.string(),
  url: z.string().url(),
  size: z.number().nonnegative(),
  createdAt: TimestampSchema,
  thumbnailUrl: z.string().url().optional(),
});

export const VideoAssetSchema = BaseAssetSchema.extend({
  type: z.literal('video'),
  duration: TimestampSchema,
  width: z.number().positive(),
  height: z.number().positive(),
  framerate: z.number().positive(),
  codec: z.string(),
  hasAudio: z.boolean(),
});

export const AudioAssetSchema = BaseAssetSchema.extend({
  type: z.literal('audio'),
  duration: TimestampSchema,
  channels: z.number().positive(),
  sampleRate: z.number().positive(),
  codec: z.string(),
  bitrate: z.number().positive(),
});

export const ImageAssetSchema = BaseAssetSchema.extend({
  type: z.literal('image'),
  width: z.number().positive(),
  height: z.number().positive(),
  format: z.enum(['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg']),
});

export const FontAssetSchema = BaseAssetSchema.extend({
  type: z.literal('font'),
  family: z.string(),
  style: z.enum(['normal', 'italic', 'oblique']),
  weight: z.number(),
  format: z.enum(['ttf', 'otf', 'woff', 'woff2']),
});

export const AssetSchema = z.discriminatedUnion('type', [
  VideoAssetSchema,
  AudioAssetSchema,
  ImageAssetSchema,
  FontAssetSchema,
]);
