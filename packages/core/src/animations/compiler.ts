/**
 * Animation Effect Compiler
 *
 * Compiles animation effects into keyframe data using GSAP.
 * This allows effects to be applied consistently in both browser and server rendering.
 */

import type { AnimationEffect } from '../schema/animations';
import type { Keyframe } from '../schema/transform';
import type { Easing } from '../schema/types';
import { calculateCharacterPositions, groupCharactersIntoWords } from './text-utils';

/**
 * Compiled keyframes for a transform property
 */
export interface CompiledKeyframes {
  position?: Keyframe<{ x: number; y: number }>[];
  scale?: Keyframe<{ x: number; y: number }>[];
  rotation?: Keyframe<number>[];
  opacity?: Keyframe<number>[];
}

/**
 * Text-specific animation data for character/word-level effects
 */
export interface TextAnimationData {
  type: 'typewriter' | 'fadePerCharacter' | 'slidePerWord' | 'blurIn';
  effect: AnimationEffect;
  characterTimings?: Array<{ charIndex: number; startTime: number; endTime: number; opacity: number }>;
  wordTimings?: Array<{ wordIndex: number; startTime: number; endTime: number; offset: { x: number; y: number }; opacity: number }>;
}

/**
 * Compile an animation effect into keyframes
 */
export function compileEffect(
  effect: AnimationEffect,
  baseTransform: {
    position: { x: number; y: number };
    scale: { x: number; y: number };
    rotation: number;
    opacity: number;
  },
  canvasDimensions?: { width: number; height: number }
): CompiledKeyframes {
  if (!effect.enabled) {
    return {};
  }

  const { startTime, duration, ease } = effect;
  const endTime = startTime + duration;

  switch (effect.type) {
    case 'fade':
      return compileFadeEffect(effect, baseTransform, startTime, endTime, ease);

    case 'slide':
      return compileSlideEffect(effect, baseTransform, startTime, endTime, ease, canvasDimensions);

    case 'scale':
      return compileScaleEffect(effect, baseTransform, startTime, endTime, ease);

    case 'rotate':
      return compileRotateEffect(effect, baseTransform, startTime, endTime, ease);

    case 'bounce':
      return compileBounceEffect(effect, baseTransform, startTime, endTime);

    case 'elastic':
      return compileElasticEffect(effect, baseTransform, startTime, endTime);

    // Text effects don't compile to simple keyframes
    case 'typewriter':
    case 'fadePerCharacter':
    case 'slidePerWord':
    case 'blurIn':
      return {}; // These are handled by compileTextEffect() instead

    default:
      return {};
  }
}

/**
 * Compile text-specific animation effects
 * Returns timing data for character/word-level animations
 */
export function compileTextEffect(
  effect: AnimationEffect,
  textContent: string,
  fontSize: number,
  fontFamily: string,
  letterSpacing: number,
  lineHeight: number,
  fontWeight: number | string,
  fontStyle: string,
  align: 'left' | 'center' | 'right'
): TextAnimationData | null {
  const { startTime, duration } = effect;
  const endTime = startTime + duration;

  switch (effect.type) {
    case 'typewriter':
      return compileTypewriterEffect(
        effect,
        textContent,
        fontSize,
        fontFamily,
        letterSpacing,
        lineHeight,
        fontWeight,
        fontStyle,
        align,
        startTime,
        endTime
      );

    case 'fadePerCharacter':
      return compileFadePerCharacterEffect(
        effect,
        textContent,
        fontSize,
        fontFamily,
        letterSpacing,
        lineHeight,
        fontWeight,
        fontStyle,
        align,
        startTime,
        endTime
      );

    case 'slidePerWord':
      return compileSlidePerWordEffect(
        effect,
        textContent,
        fontSize,
        fontFamily,
        letterSpacing,
        lineHeight,
        fontWeight,
        fontStyle,
        align,
        startTime,
        endTime
      );

    case 'blurIn':
      // Blur effect will need special handling in renderer
      return {
        type: 'blurIn',
        effect,
      };

    default:
      return null;
  }
}

/**
 * Compile fade effect
 */
function compileFadeEffect(
  effect: Extract<AnimationEffect, { type: 'fade' }>,
  baseTransform: any,
  startTime: number,
  endTime: number,
  ease: string
): CompiledKeyframes {
  const from = effect.from ?? (effect.direction === 'in' ? 0 : baseTransform.opacity);
  const to = effect.to ?? (effect.direction === 'in' ? baseTransform.opacity : 0);

  return {
    opacity: [
      { time: startTime, value: from, easing: mapEasing(ease) },
      { time: endTime, value: to, easing: { type: 'linear' } },
    ],
  };
}

/**
 * Compile slide effect
 */
function compileSlideEffect(
  effect: Extract<AnimationEffect, { type: 'slide' }>,
  baseTransform: any,
  startTime: number,
  endTime: number,
  ease: string,
  _canvasDimensions?: { width: number; height: number }
): CompiledKeyframes {
  const distance = effect.distance ?? 200;
  let fromX = baseTransform.position.x;
  let fromY = baseTransform.position.y;

  switch (effect.direction) {
    case 'left':
      fromX -= distance;
      break;
    case 'right':
      fromX += distance;
      break;
    case 'up':
      fromY -= distance;
      break;
    case 'down':
      fromY += distance;
      break;
  }

  return {
    position: [
      { time: startTime, value: { x: fromX, y: fromY }, easing: mapEasing(ease) },
      { time: endTime, value: { x: baseTransform.position.x, y: baseTransform.position.y }, easing: { type: 'linear' } },
    ],
  };
}

/**
 * Compile scale effect
 */
function compileScaleEffect(
  effect: Extract<AnimationEffect, { type: 'scale' }>,
  baseTransform: any,
  startTime: number,
  endTime: number,
  ease: string
): CompiledKeyframes {
  const from = effect.from ?? (effect.direction === 'in' ? 0 : baseTransform.scale.x);
  const to = effect.to ?? (effect.direction === 'in' ? baseTransform.scale.x : 0);

  return {
    scale: [
      { time: startTime, value: { x: from, y: from }, easing: mapEasing(ease) },
      { time: endTime, value: { x: to, y: to }, easing: { type: 'linear' } },
    ],
  };
}

/**
 * Compile rotate effect
 */
function compileRotateEffect(
  effect: Extract<AnimationEffect, { type: 'rotate' }>,
  baseTransform: any,
  startTime: number,
  endTime: number,
  ease: string
): CompiledKeyframes {
  const degrees = effect.degrees ?? 360;
  const multiplier = effect.direction === 'clockwise' ? 1 : -1;
  const targetRotation = baseTransform.rotation + degrees * multiplier;

  return {
    rotation: [
      { time: startTime, value: baseTransform.rotation, easing: mapEasing(ease) },
      { time: endTime, value: targetRotation, easing: { type: 'linear' } },
    ],
  };
}

/**
 * Compile bounce effect
 */
function compileBounceEffect(
  effect: Extract<AnimationEffect, { type: 'bounce' }>,
  baseTransform: any,
  startTime: number,
  endTime: number
): CompiledKeyframes {
  const height = effect.height ?? 100;
  const direction = effect.direction;

  if (direction === 'in') {
    // Bounce in from above
    return {
      position: [
        { time: startTime, value: { x: baseTransform.position.x, y: baseTransform.position.y - height }, easing: { type: 'ease-out' } },
        { time: endTime, value: { x: baseTransform.position.x, y: baseTransform.position.y }, easing: { type: 'linear' } },
      ],
      opacity: [
        { time: startTime, value: 0, easing: { type: 'linear' } },
        { time: startTime + 0.1, value: 1, easing: { type: 'linear' } },
      ],
    };
  } else {
    // Bounce out upward
    return {
      position: [
        { time: startTime, value: { x: baseTransform.position.x, y: baseTransform.position.y }, easing: { type: 'ease-in' } },
        { time: endTime, value: { x: baseTransform.position.x, y: baseTransform.position.y - height }, easing: { type: 'linear' } },
      ],
      opacity: [
        { time: endTime - 0.1, value: 1, easing: { type: 'linear' } },
        { time: endTime, value: 0, easing: { type: 'linear' } },
      ],
    };
  }
}

/**
 * Compile elastic effect
 */
function compileElasticEffect(
  effect: Extract<AnimationEffect, { type: 'elastic' }>,
  baseTransform: any,
  startTime: number,
  endTime: number
): CompiledKeyframes {
  // amplitude parameter could be used for more complex elastic animations in the future
  const direction = effect.direction;

  if (direction === 'in') {
    return {
      scale: [
        { time: startTime, value: { x: 0, y: 0 }, easing: { type: 'ease-out' } },
        { time: endTime, value: { x: baseTransform.scale.x, y: baseTransform.scale.y }, easing: { type: 'linear' } },
      ],
      opacity: [
        { time: startTime, value: 0, easing: { type: 'linear' } },
        { time: startTime + 0.1, value: 1, easing: { type: 'linear' } },
      ],
    };
  } else {
    return {
      scale: [
        { time: startTime, value: { x: baseTransform.scale.x, y: baseTransform.scale.y }, easing: { type: 'ease-in' } },
        { time: endTime, value: { x: 0, y: 0 }, easing: { type: 'linear' } },
      ],
      opacity: [
        { time: endTime - 0.1, value: 1, easing: { type: 'linear' } },
        { time: endTime, value: 0, easing: { type: 'linear' } },
      ],
    };
  }
}

/**
 * Map GSAP easing to our simplified easing type
 */
function mapEasing(ease: string): Easing {
  if (ease.includes('inOut')) return { type: 'ease-in-out' };
  if (ease.includes('.in')) return { type: 'ease-in' };
  if (ease.includes('.out')) return { type: 'ease-out' };
  return { type: 'linear' };
}

/**
 * Merge multiple compiled effects into a single set of keyframes
 */
export function mergeCompiledEffects(effects: CompiledKeyframes[]): CompiledKeyframes {
  const merged: CompiledKeyframes = {
    position: [],
    scale: [],
    rotation: [],
    opacity: [],
  };

  for (const effect of effects) {
    if (effect.position) {
      merged.position = [...(merged.position || []), ...effect.position];
    }
    if (effect.scale) {
      merged.scale = [...(merged.scale || []), ...effect.scale];
    }
    if (effect.rotation) {
      merged.rotation = [...(merged.rotation || []), ...effect.rotation];
    }
    if (effect.opacity) {
      merged.opacity = [...(merged.opacity || []), ...effect.opacity];
    }
  }

  // Sort keyframes by time
  if (merged.position) merged.position.sort((a, b) => a.time - b.time);
  if (merged.scale) merged.scale.sort((a, b) => a.time - b.time);
  if (merged.rotation) merged.rotation.sort((a, b) => a.time - b.time);
  if (merged.opacity) merged.opacity.sort((a, b) => a.time - b.time);

  return merged;
}

/**
 * Apply compiled effects to a layer's transform
 */
export function applyCompiledEffects(
  baseTransform: any,
  compiledEffects: CompiledKeyframes
): any {
  const result = { ...baseTransform };

  if (compiledEffects.position && compiledEffects.position.length > 0) {
    result.position = { keyframes: compiledEffects.position };
  }
  if (compiledEffects.scale && compiledEffects.scale.length > 0) {
    result.scale = { keyframes: compiledEffects.scale };
  }
  if (compiledEffects.rotation && compiledEffects.rotation.length > 0) {
    result.rotation = { keyframes: compiledEffects.rotation };
  }
  if (compiledEffects.opacity && compiledEffects.opacity.length > 0) {
    result.opacity = { keyframes: compiledEffects.opacity };
  }

  return result;
}

/**
 * Compile typewriter effect
 * Characters appear one by one from left to right
 */
function compileTypewriterEffect(
  effect: Extract<AnimationEffect, { type: 'typewriter' }>,
  textContent: string,
  fontSize: number,
  fontFamily: string,
  letterSpacing: number,
  lineHeight: number,
  fontWeight: number | string,
  fontStyle: string,
  align: 'left' | 'center' | 'right',
  startTime: number,
  endTime: number
): TextAnimationData {
  // charactersPerSecond parameter available for future use if needed
  // const charactersPerSecond = effect.charactersPerSecond ?? 10;
  const characters = calculateCharacterPositions(
    textContent,
    fontSize,
    fontFamily,
    letterSpacing,
    lineHeight,
    fontWeight,
    fontStyle,
    align
  );

  const totalDuration = endTime - startTime;
  const timePerCharacter = characters.length > 0 ? totalDuration / characters.length : 0;

  const characterTimings = characters.map((_char, index) => {
    const charStartTime = startTime + index * timePerCharacter;
    const charEndTime = charStartTime + timePerCharacter;

    return {
      charIndex: index,
      startTime: charStartTime,
      endTime: charEndTime,
      opacity: 1, // Character is fully visible after it appears
    };
  });

  return {
    type: 'typewriter',
    effect,
    characterTimings,
  };
}

/**
 * Compile fade-per-character effect
 * Characters fade in one after another with staggered timing
 */
function compileFadePerCharacterEffect(
  effect: Extract<AnimationEffect, { type: 'fadePerCharacter' }>,
  textContent: string,
  fontSize: number,
  fontFamily: string,
  letterSpacing: number,
  lineHeight: number,
  fontWeight: number | string,
  fontStyle: string,
  align: 'left' | 'center' | 'right',
  startTime: number,
  endTime: number
): TextAnimationData {
  const stagger = effect.stagger ?? 0.05;
  const from = effect.from ?? 'start';

  const characters = calculateCharacterPositions(
    textContent,
    fontSize,
    fontFamily,
    letterSpacing,
    lineHeight,
    fontWeight,
    fontStyle,
    align
  );

  // Determine order based on 'from' parameter
  const indices = characters.map((_, i) => i);
  if (from === 'end') {
    indices.reverse();
  } else if (from === 'center') {
    // Start from center and go outwards
    const center = Math.floor(characters.length / 2);
    const reordered: number[] = [];
    for (let i = 0; i < characters.length; i++) {
      const offset = Math.floor(i / 2);
      const index = i % 2 === 0 ? center + offset : center - offset - 1;
      if (index >= 0 && index < characters.length) {
        reordered.push(index);
      }
    }
    indices.splice(0, indices.length, ...reordered);
  }

  const fadeDuration = 0.3; // Each character takes 0.3s to fade in

  const characterTimings = indices.map((originalIndex, sequenceIndex) => {
    const charStartTime = startTime + sequenceIndex * stagger;
    const charEndTime = Math.min(charStartTime + fadeDuration, endTime);

    return {
      charIndex: originalIndex,
      startTime: charStartTime,
      endTime: charEndTime,
      opacity: 1,
    };
  });

  return {
    type: 'fadePerCharacter',
    effect,
    characterTimings,
  };
}

/**
 * Compile slide-per-word effect
 * Words slide in one by one with staggered timing
 */
function compileSlidePerWordEffect(
  effect: Extract<AnimationEffect, { type: 'slidePerWord' }>,
  textContent: string,
  fontSize: number,
  fontFamily: string,
  letterSpacing: number,
  lineHeight: number,
  fontWeight: number | string,
  fontStyle: string,
  align: 'left' | 'center' | 'right',
  startTime: number,
  endTime: number
): TextAnimationData {
  const stagger = effect.stagger ?? 0.1;
  const distance = effect.distance ?? 50;
  const direction = effect.direction;

  const characters = calculateCharacterPositions(
    textContent,
    fontSize,
    fontFamily,
    letterSpacing,
    lineHeight,
    fontWeight,
    fontStyle,
    align
  );

  const words = groupCharactersIntoWords(textContent, characters);

  const slideDuration = 0.5; // Each word takes 0.5s to slide in

  const wordTimings = words.map((_word, wordIndex) => {
    const wordStartTime = startTime + wordIndex * stagger;
    const wordEndTime = Math.min(wordStartTime + slideDuration, endTime);

    // Calculate offset based on direction
    let offsetX = 0;
    let offsetY = 0;
    switch (direction) {
      case 'left':
        offsetX = -distance;
        break;
      case 'right':
        offsetX = distance;
        break;
      case 'up':
        offsetY = -distance;
        break;
      case 'down':
        offsetY = distance;
        break;
    }

    return {
      wordIndex,
      startTime: wordStartTime,
      endTime: wordEndTime,
      offset: { x: offsetX, y: offsetY },
      opacity: 1,
    };
  });

  return {
    type: 'slidePerWord',
    effect,
    wordTimings,
  };
}
