/**
 * @video-editor/core
 *
 * Pure TypeScript domain logic and schema for video editor.
 * This package contains types, validation, keyframe evaluation, and utilities.
 */

// Schema exports
export * from './schema/types';
export * from './schema/layer';
export * from './schema/transform';
export * from './schema/effects';
export * from './schema/assets';
export * from './schema/animations';

// Validation exports
export * from './validation';

// Keyframe animation exports
export * from './keyframes';

// Color utilities
export * from './color';

// Timing utilities
export * from './timing';

// Random utilities
export * from './utils/random';

// Animation effects
export * from './animations';
