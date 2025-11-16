/**
 * Asset metadata extraction using ffprobe
 */

import ffmpeg from 'fluent-ffmpeg';

export interface VideoMetadata {
  duration: number; // milliseconds
  width: number;
  height: number;
  framerate: number;
  codec: string;
  bitrate: number;
  hasAudio: boolean;
}

export interface AudioMetadata {
  duration: number; // milliseconds
  channels: number;
  sampleRate: number;
  codec: string;
  bitrate: number;
}

export interface ImageMetadata {
  width: number;
  height: number;
  format: string;
}

/**
 * Probe video file metadata
 * @param filePath Path to video file
 * @returns Promise resolving to video metadata
 */
export function probeVideo(filePath: string): Promise<VideoMetadata> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) {
        reject(err);
        return;
      }

      const videoStream = metadata.streams.find((s) => s.codec_type === 'video');
      const audioStream = metadata.streams.find((s) => s.codec_type === 'audio');

      if (!videoStream) {
        reject(new Error('No video stream found'));
        return;
      }

      // Calculate framerate
      let framerate = 30; // default
      if (videoStream.r_frame_rate) {
        const [num, den] = videoStream.r_frame_rate.split('/').map(Number);
        if (den) {
          framerate = num / den;
        }
      } else if (videoStream.avg_frame_rate) {
        const [num, den] = videoStream.avg_frame_rate.split('/').map(Number);
        if (den) {
          framerate = num / den;
        }
      }

      resolve({
        duration: (metadata.format.duration || 0) * 1000,
        width: videoStream.width || 0,
        height: videoStream.height || 0,
        framerate,
        codec: videoStream.codec_name || 'unknown',
        bitrate: metadata.format.bit_rate || 0,
        hasAudio: Boolean(audioStream),
      });
    });
  });
}

/**
 * Probe audio file metadata
 * @param filePath Path to audio file
 * @returns Promise resolving to audio metadata
 */
export function probeAudio(filePath: string): Promise<AudioMetadata> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) {
        reject(err);
        return;
      }

      const audioStream = metadata.streams.find((s) => s.codec_type === 'audio');

      if (!audioStream) {
        reject(new Error('No audio stream found'));
        return;
      }

      const bitrate = Number(audioStream.bit_rate || metadata.format.bit_rate || 0);

      resolve({
        duration: (metadata.format.duration || 0) * 1000,
        channels: audioStream.channels || 2,
        sampleRate: audioStream.sample_rate || 44100,
        codec: audioStream.codec_name || 'unknown',
        bitrate,
      });
    });
  });
}

/**
 * Probe image file metadata
 * @param filePath Path to image file
 * @returns Promise resolving to image metadata
 */
export function probeImage(filePath: string): Promise<ImageMetadata> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) {
        reject(err);
        return;
      }

      const videoStream = metadata.streams.find((s) => s.codec_type === 'video');

      if (!videoStream) {
        reject(new Error('No video stream found in image'));
        return;
      }

      resolve({
        width: videoStream.width || 0,
        height: videoStream.height || 0,
        format: videoStream.codec_name || 'unknown',
      });
    });
  });
}

/**
 * Detect file type
 * @param filePath Path to media file
 * @returns Promise resolving to file type
 */
export function detectFileType(
  filePath: string
): Promise<'video' | 'audio' | 'image' | 'unknown'> {
  return new Promise((resolve, reject) => {
    ffmpeg.ffprobe(filePath, (err, metadata) => {
      if (err) {
        reject(err);
        return;
      }

      const hasVideo = metadata.streams.some((s) => s.codec_type === 'video');
      const hasAudio = metadata.streams.some((s) => s.codec_type === 'audio');

      // Check if it's an image (single frame video)
      if (hasVideo && !hasAudio) {
        const videoStream = metadata.streams.find((s) => s.codec_type === 'video');
        const nbFrames = videoStream?.nb_frames;
        const frameCount = typeof nbFrames === 'string' ? parseInt(nbFrames, 10) : nbFrames;
        if (videoStream && frameCount === 1) {
          resolve('image');
          return;
        }
      }

      if (hasVideo) {
        resolve('video');
      } else if (hasAudio) {
        resolve('audio');
      } else {
        resolve('unknown');
      }
    });
  });
}
