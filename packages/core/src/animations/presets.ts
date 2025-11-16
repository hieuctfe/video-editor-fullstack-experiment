/**
 * Animation Effect Presets
 *
 * Predefined animation effects that users can apply to layers.
 * Each preset defines default parameters that can be customized.
 */

import type { EffectMetadata, AnimationEffect } from '../schema/animations';

/**
 * Transform effect presets metadata
 */
export const TRANSFORM_EFFECT_PRESETS: EffectMetadata[] = [
  {
    type: 'fade',
    category: 'transform',
    displayName: 'Fade In/Out',
    description: 'Gradually change opacity from transparent to opaque or vice versa',
    previewDuration: 1,
    compatibleLayerTypes: ['shape', 'text', 'image', 'video'],
  },
  {
    type: 'slide',
    category: 'transform',
    displayName: 'Slide',
    description: 'Slide in from a direction (left, right, up, down)',
    previewDuration: 1,
    compatibleLayerTypes: ['shape', 'text', 'image', 'video'],
  },
  {
    type: 'scale',
    category: 'transform',
    displayName: 'Scale',
    description: 'Grow or shrink from a point',
    previewDuration: 1,
    compatibleLayerTypes: ['shape', 'text', 'image', 'video'],
  },
  {
    type: 'rotate',
    category: 'transform',
    displayName: 'Rotate',
    description: 'Spin clockwise or counterclockwise',
    previewDuration: 1.5,
    compatibleLayerTypes: ['shape', 'text', 'image', 'video'],
  },
  {
    type: 'bounce',
    category: 'transform',
    displayName: 'Bounce',
    description: 'Bounce in or out with spring physics',
    previewDuration: 1.2,
    compatibleLayerTypes: ['shape', 'text', 'image', 'video'],
  },
  {
    type: 'elastic',
    category: 'transform',
    displayName: 'Elastic',
    description: 'Elastic stretch and snap effect',
    previewDuration: 1.5,
    compatibleLayerTypes: ['shape', 'text', 'image', 'video'],
  },
];

/**
 * Text effect presets metadata
 */
export const TEXT_EFFECT_PRESETS: EffectMetadata[] = [
  {
    type: 'typewriter',
    category: 'text',
    displayName: 'Typewriter',
    description: 'Characters appear one by one as if being typed',
    previewDuration: 2,
    compatibleLayerTypes: ['text'],
  },
  {
    type: 'fadePerCharacter',
    category: 'text',
    displayName: 'Fade Per Character',
    description: 'Each character fades in sequentially',
    previewDuration: 1.5,
    compatibleLayerTypes: ['text'],
  },
  {
    type: 'slidePerWord',
    category: 'text',
    displayName: 'Slide Per Word',
    description: 'Each word slides in from a direction',
    previewDuration: 2,
    compatibleLayerTypes: ['text'],
  },
  {
    type: 'blurIn',
    category: 'text',
    displayName: 'Blur In',
    description: 'Text starts blurred and sharpens over time',
    previewDuration: 1,
    compatibleLayerTypes: ['text'],
  },
];

/**
 * All effect presets combined
 */
export const ALL_EFFECT_PRESETS: EffectMetadata[] = [
  ...TRANSFORM_EFFECT_PRESETS,
  ...TEXT_EFFECT_PRESETS,
];

/**
 * Create a default animation effect with sensible defaults
 */
export function createDefaultEffect(
  type: AnimationEffect['type'],
  layerId: string,
  startTime: number = 0
): AnimationEffect {
  const baseId = `${layerId}-${type}-${Date.now()}`;

  const baseEffect = {
    id: baseId,
    name: `${type} effect`,
    duration: 1,
    startTime,
    ease: 'power2.out' as const,
    enabled: true,
  };

  switch (type) {
    case 'fade':
      return {
        ...baseEffect,
        type: 'fade',
        direction: 'in',
        from: 0,
        to: 1,
        ease: 'power2.out',
      };

    case 'slide':
      return {
        ...baseEffect,
        type: 'slide',
        direction: 'left',
        distance: 200,
        ease: 'power2.out',
      };

    case 'scale':
      return {
        ...baseEffect,
        type: 'scale',
        direction: 'in',
        from: 0,
        to: 1,
        ease: 'power2.out',
      };

    case 'rotate':
      return {
        ...baseEffect,
        type: 'rotate',
        direction: 'clockwise',
        degrees: 360,
        duration: 1.5,
        ease: 'power2.out',
      };

    case 'bounce':
      return {
        ...baseEffect,
        type: 'bounce',
        direction: 'in',
        height: 100,
        ease: 'bounce.out',
      };

    case 'elastic':
      return {
        ...baseEffect,
        type: 'elastic',
        direction: 'in',
        amplitude: 1,
        ease: 'elastic.out',
      };

    case 'typewriter':
      return {
        ...baseEffect,
        type: 'typewriter',
        charactersPerSecond: 10,
        duration: 2,
        ease: 'linear',
      };

    case 'fadePerCharacter':
      return {
        ...baseEffect,
        type: 'fadePerCharacter',
        stagger: 0.05,
        from: 'start',
        duration: 1.5,
        ease: 'power2.out',
      };

    case 'slidePerWord':
      return {
        ...baseEffect,
        type: 'slidePerWord',
        direction: 'left',
        stagger: 0.1,
        distance: 50,
        duration: 2,
        ease: 'power2.out',
      };

    case 'blurIn':
      return {
        ...baseEffect,
        type: 'blurIn',
        blurAmount: 20,
        duration: 1,
        ease: 'power2.out',
      };

    default:
      // Fallback to fade in
      return {
        ...baseEffect,
        type: 'fade',
        direction: 'in',
        from: 0,
        to: 1,
      };
  }
}

/**
 * Get effect metadata by type
 */
export function getEffectMetadata(type: AnimationEffect['type']): EffectMetadata | undefined {
  return ALL_EFFECT_PRESETS.find((preset) => preset.type === type);
}

/**
 * Get effects by category
 */
export function getEffectsByCategory(category: 'transform' | 'text'): EffectMetadata[] {
  return ALL_EFFECT_PRESETS.filter((preset) => preset.category === category);
}

/**
 * Check if effect is compatible with layer type
 */
export function isEffectCompatible(
  effectType: AnimationEffect['type'],
  layerType: 'shape' | 'text' | 'image' | 'video'
): boolean {
  const metadata = getEffectMetadata(effectType);
  return metadata?.compatibleLayerTypes.includes(layerType) ?? false;
}
