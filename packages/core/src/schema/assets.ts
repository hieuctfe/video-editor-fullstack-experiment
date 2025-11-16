/**
 * Asset type definitions
 * Defines media assets and fonts
 */

import type { UUID, Timestamp } from './types';

/**
 * Asset type discriminator
 */
export type AssetType = 'video' | 'audio' | 'image' | 'font';

/**
 * Base asset properties
 */
export interface BaseAsset {
  id: UUID;
  name: string;
  type: AssetType;
  url: string;
  size: number; // bytes
  createdAt: Timestamp;
  thumbnailUrl?: string;
}

/**
 * Video asset metadata
 */
export interface VideoAsset extends BaseAsset {
  type: 'video';
  duration: Timestamp;
  width: number;
  height: number;
  framerate: number;
  codec: string;
  hasAudio: boolean;
}

/**
 * Audio asset metadata
 */
export interface AudioAsset extends BaseAsset {
  type: 'audio';
  duration: Timestamp;
  channels: number;
  sampleRate: number;
  codec: string;
  bitrate: number;
}

/**
 * Image asset metadata
 */
export interface ImageAsset extends BaseAsset {
  type: 'image';
  width: number;
  height: number;
  format: 'png' | 'jpg' | 'jpeg' | 'gif' | 'webp' | 'svg';
}

/**
 * Font asset metadata
 */
export interface FontAsset extends BaseAsset {
  type: 'font';
  family: string;
  style: 'normal' | 'italic' | 'oblique';
  weight: number;
  format: 'ttf' | 'otf' | 'woff' | 'woff2';
}

/**
 * Union type for all asset types
 */
export type Asset = VideoAsset | AudioAsset | ImageAsset | FontAsset;

/**
 * Font specification for text rendering
 */
export interface FontSpec {
  family: string;
  weight: number | 'normal' | 'bold';
  style: 'normal' | 'italic' | 'oblique';
}

/**
 * Font registry entry
 */
export interface FontRegistryEntry {
  spec: FontSpec;
  url: string;
  loaded: boolean;
}

/**
 * Asset upload status
 */
export type UploadStatus = 'pending' | 'uploading' | 'processing' | 'completed' | 'failed';

/**
 * Asset upload progress
 */
export interface AssetUploadProgress {
  assetId: UUID;
  status: UploadStatus;
  progress: number; // 0-100
  error?: string;
}
