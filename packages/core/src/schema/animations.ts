/**
 * Animation Effect Types
 *
 * Defines preset animation effects that compile to keyframes using GSAP.
 * Effects provide a more intuitive UX compared to manual keyframe manipulation.
 */

/**
 * Base animation effect interface
 */
export interface BaseAnimationEffect {
  id: string;
  name: string;
  duration: number; // Duration in seconds
  startTime: number; // Start time in seconds (relative to clip start)
  ease: EasingType;
  enabled: boolean;
}

/**
 * Easing types supported by GSAP
 */
export type EasingType =
  | 'none'
  | 'linear'
  | 'power1.in'
  | 'power1.out'
  | 'power1.inOut'
  | 'power2.in'
  | 'power2.out'
  | 'power2.inOut'
  | 'power3.in'
  | 'power3.out'
  | 'power3.inOut'
  | 'power4.in'
  | 'power4.out'
  | 'power4.inOut'
  | 'back.in'
  | 'back.out'
  | 'back.inOut'
  | 'bounce.in'
  | 'bounce.out'
  | 'bounce.inOut'
  | 'elastic.in'
  | 'elastic.out'
  | 'elastic.inOut'
  | 'circ.in'
  | 'circ.out'
  | 'circ.inOut'
  | 'expo.in'
  | 'expo.out'
  | 'expo.inOut';

/**
 * Transform-based animation effects
 */

export interface FadeEffect extends BaseAnimationEffect {
  type: 'fade';
  direction: 'in' | 'out';
  from?: number; // Opacity start (0-1)
  to?: number; // Opacity end (0-1)
}

export interface SlideEffect extends BaseAnimationEffect {
  type: 'slide';
  direction: 'left' | 'right' | 'up' | 'down';
  distance?: number; // Distance in pixels (default: canvas width/height)
}

export interface ScaleEffect extends BaseAnimationEffect {
  type: 'scale';
  direction: 'in' | 'out';
  from?: number; // Scale start (default: 0 for in, 1 for out)
  to?: number; // Scale end (default: 1 for in, 0 for out)
}

export interface RotateEffect extends BaseAnimationEffect {
  type: 'rotate';
  direction: 'clockwise' | 'counterclockwise';
  degrees: number; // Rotation amount (default: 360)
}

export interface BounceEffect extends BaseAnimationEffect {
  type: 'bounce';
  direction: 'in' | 'out';
  height?: number; // Bounce height in pixels (default: 100)
}

export interface ElasticEffect extends BaseAnimationEffect {
  type: 'elastic';
  direction: 'in' | 'out';
  amplitude?: number; // Amplitude of oscillation (default: 1)
}

/**
 * Text-specific animation effects
 */

export interface TypewriterEffect extends BaseAnimationEffect {
  type: 'typewriter';
  charactersPerSecond?: number; // Speed of typing (default: 10)
}

export interface FadePerCharacterEffect extends BaseAnimationEffect {
  type: 'fadePerCharacter';
  stagger?: number; // Delay between characters in seconds (default: 0.05)
  from?: 'start' | 'end' | 'center'; // Direction of animation
}

export interface SlidePerWordEffect extends BaseAnimationEffect {
  type: 'slidePerWord';
  direction: 'left' | 'right' | 'up' | 'down';
  stagger?: number; // Delay between words in seconds (default: 0.1)
  distance?: number; // Distance in pixels (default: 50)
}

export interface BlurInEffect extends BaseAnimationEffect {
  type: 'blurIn';
  blurAmount?: number; // Starting blur radius (default: 20)
}

/**
 * Union type for all animation effects
 */
export type AnimationEffect =
  | FadeEffect
  | SlideEffect
  | ScaleEffect
  | RotateEffect
  | BounceEffect
  | ElasticEffect
  | TypewriterEffect
  | FadePerCharacterEffect
  | SlidePerWordEffect
  | BlurInEffect;

/**
 * Animation effect category for UI organization
 */
export type EffectCategory = 'transform' | 'text';

/**
 * Effect metadata for library display
 */
export interface EffectMetadata {
  type: AnimationEffect['type'];
  category: EffectCategory;
  displayName: string;
  description: string;
  icon?: string;
  previewDuration?: number; // Duration for preview animation
  compatibleLayerTypes: ('shape' | 'text' | 'image' | 'video')[];
}
