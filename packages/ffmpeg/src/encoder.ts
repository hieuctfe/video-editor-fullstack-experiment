/**
 * Video encoding functions using FFmpeg
 * Supports MP4 and WebM output formats
 */

import type { Readable } from 'stream';

import ffmpeg from 'fluent-ffmpeg';

export interface EncodingOptions {
  width: number;
  height: number;
  framerate: number;
  codec: 'h264' | 'h265' | 'vp8' | 'vp9';
  bitrate?: string; // e.g., '2000k'
  preset?: 'ultrafast' | 'fast' | 'medium' | 'slow' | 'veryslow';
  crf?: number; // Constant Rate Factor (0-51, lower = better quality)
  pixelFormat?: string;
}

export interface MP4Options extends EncodingOptions {
  codec: 'h264' | 'h265';
  fastStart?: boolean; // Enable for web streaming
}

export interface WebMOptions extends EncodingOptions {
  codec: 'vp8' | 'vp9';
}

/**
 * Encode a sequence of frames to MP4
 * @param inputPattern Path pattern for input frames (e.g., 'frame%04d.png')
 * @param outputPath Output MP4 file path
 * @param options Encoding options
 * @returns Promise that resolves when encoding is complete
 */
export function encodeToMP4(
  inputPattern: string,
  outputPath: string,
  options: MP4Options
): Promise<void> {
  return new Promise((resolve, reject) => {
    let command = ffmpeg(inputPattern)
      .inputFPS(options.framerate)
      .videoCodec(options.codec === 'h265' ? 'libx265' : 'libx264')
      .size(`${options.width}x${options.height}`)
      .fps(options.framerate);

    // Add bitrate or CRF
    if (options.bitrate) {
      command = command.videoBitrate(options.bitrate);
    } else if (options.crf !== undefined) {
      command = command.outputOptions([`-crf ${options.crf}`]);
    }

    // Add preset
    if (options.preset) {
      command = command.outputOptions([`-preset ${options.preset}`]);
    }

    // Add pixel format
    if (options.pixelFormat) {
      command = command.outputOptions([`-pix_fmt ${options.pixelFormat}`]);
    }

    // Enable fast start for web streaming
    if (options.fastStart) {
      command = command.outputOptions(['-movflags', 'faststart']);
    }

    command
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', (err) => reject(err))
      .run();
  });
}

/**
 * Encode a sequence of frames to WebM
 * @param inputPattern Path pattern for input frames
 * @param outputPath Output WebM file path
 * @param options Encoding options
 * @returns Promise that resolves when encoding is complete
 */
export function encodeToWebM(
  inputPattern: string,
  outputPath: string,
  options: WebMOptions
): Promise<void> {
  return new Promise((resolve, reject) => {
    let command = ffmpeg(inputPattern)
      .inputFPS(options.framerate)
      .videoCodec(options.codec === 'vp9' ? 'libvpx-vp9' : 'libvpx')
      .size(`${options.width}x${options.height}`)
      .fps(options.framerate);

    // Add bitrate or CRF
    if (options.bitrate) {
      command = command.videoBitrate(options.bitrate);
    } else if (options.crf !== undefined) {
      command = command.outputOptions([`-crf ${options.crf}`]);
    }

    // Add preset
    if (options.preset) {
      command = command.outputOptions([`-preset ${options.preset}`]);
    }

    command
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', (err) => reject(err))
      .run();
  });
}

/**
 * Encode from a stream of PNG images
 * @param imageStream Readable stream of PNG images
 * @param outputPath Output video file path
 * @param options Encoding options
 * @returns Promise that resolves when encoding is complete
 */
export function encodeFromStream(
  imageStream: Readable,
  outputPath: string,
  options: EncodingOptions
): Promise<void> {
  return new Promise((resolve, reject) => {
    const codecMap = {
      h264: 'libx264',
      h265: 'libx265',
      vp8: 'libvpx',
      vp9: 'libvpx-vp9',
    };

    let command = ffmpeg()
      .input(imageStream)
      .inputFormat('image2pipe')
      .inputFPS(options.framerate)
      .videoCodec(codecMap[options.codec])
      .size(`${options.width}x${options.height}`)
      .fps(options.framerate);

    if (options.bitrate) {
      command = command.videoBitrate(options.bitrate);
    }

    if (options.preset) {
      command = command.outputOptions([`-preset ${options.preset}`]);
    }

    command
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', (err) => reject(err))
      .run();
  });
}

/**
 * Get progress updates during encoding
 * @param command FFmpeg command
 * @param onProgress Callback for progress updates
 */
export function attachProgressHandler(
  command: ffmpeg.FfmpegCommand,
  onProgress: (progress: { percent: number; currentFrame: number }) => void
): void {
  command.on('progress', (progress) => {
    onProgress({
      percent: progress.percent || 0,
      currentFrame: progress.frames || 0,
    });
  });
}
