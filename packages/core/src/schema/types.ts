/**
 * Core type definitions for video editor
 * Defines the main data structures: Project, Track, Clip
 */

import type { Layer } from './layer';

/**
 * Timestamp in milliseconds
 */
export type Timestamp = number;

/**
 * UUID string
 */
export type UUID = string;

/**
 * Color in hex format (#RRGGBB or #RRGGBBAA)
 */
export type HexColor = string;

/**
 * RGBA color representation
 */
export interface RGBAColor {
  r: number; // 0-255
  g: number; // 0-255
  b: number; // 0-255
  a: number; // 0-1
}

/**
 * 2D vector
 */
export interface Vec2 {
  x: number;
  y: number;
}

/**
 * Rectangle dimensions
 */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Base clip properties
 */
export interface BaseClip {
  id: UUID;
  name?: string;
  layerId: UUID; // Reference to layer in project.layers
  startTime: Timestamp;
  duration: Timestamp;
}

/**
 * Video clip reference
 */
export interface VideoClip extends BaseClip {
  type: 'video';
  assetId: UUID;
  trimStart: Timestamp;
  trimEnd: Timestamp;
  playbackSpeed: number; // 1.0 = normal speed
}

/**
 * Image clip reference
 */
export interface ImageClip extends BaseClip {
  type: 'image';
  assetId: UUID;
}

/**
 * Audio clip reference
 */
export interface AudioClip extends BaseClip {
  type: 'audio';
  assetId: UUID;
  trimStart: Timestamp;
  trimEnd: Timestamp;
  volume: number; // 0-1
  fadeIn?: Timestamp;
  fadeOut?: Timestamp;
}

/**
 * Union type for all clip types
 */
export type Clip = VideoClip | ImageClip | AudioClip;

/**
 * Track containing multiple clips
 */
export interface Track {
  id: UUID;
  type: 'video' | 'audio';
  name: string;
  clips: Clip[];
  muted: boolean;
  locked: boolean;
  opacity?: number; // 0-1, for video tracks only
}

/**
 * Canvas/project dimensions
 */
export interface Dimensions {
  width: number;
  height: number;
}

/**
 * Project settings
 */
export interface ProjectSettings {
  dimensions: Dimensions;
  framerate: number; // frames per second
  duration: Timestamp;
  backgroundColor: HexColor;
  seed?: number; // Random seed for deterministic rendering
}

/**
 * Main project structure
 */
export interface Project {
  id: UUID;
  name: string;
  settings: ProjectSettings;
  layers: Layer[]; // All layers in the project
  tracks: Track[]; // Timeline tracks containing clips that reference layers
  createdAt: Timestamp;
  updatedAt: Timestamp;
  version: string; // schema version for migration compatibility
}

/**
 * Easing function type
 */
export type EasingFunction =
  | 'linear'
  | 'ease-in'
  | 'ease-out'
  | 'ease-in-out'
  | 'cubic-bezier';

/**
 * Cubic bezier control points
 */
export interface CubicBezier {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/**
 * Easing configuration
 */
export type Easing =
  | { type: 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out' }
  | { type: 'cubic-bezier'; points: CubicBezier };
