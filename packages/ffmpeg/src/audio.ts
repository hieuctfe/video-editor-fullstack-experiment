/**
 * Audio mixing and filter graph generation for FFmpeg
 */

import ffmpeg from 'fluent-ffmpeg';

export interface AudioTrack {
  path: string;
  startTime: number; // milliseconds
  duration?: number; // milliseconds
  volume: number; // 0-1
  fadeIn?: number; // milliseconds
  fadeOut?: number; // milliseconds
  trimStart?: number; // milliseconds
  trimEnd?: number; // milliseconds
}

/**
 * Generate FFmpeg filter complex for audio mixing
 * @param tracks Array of audio tracks to mix
 * @returns FFmpeg filter complex string
 */
export function generateAudioFilterGraph(tracks: AudioTrack[]): string {
  if (tracks.length === 0) {
    return '';
  }

  const filters: string[] = [];
  const mixInputs: string[] = [];

  tracks.forEach((track, index) => {
    let filterChain = '[' + index + ':a]';

    // Apply trim if specified
    if (track.trimStart !== undefined || track.trimEnd !== undefined) {
      const start = track.trimStart ? track.trimStart / 1000 : 0;
      const end = track.trimEnd ? track.trimEnd / 1000 : '';
      filterChain += 'atrim=start=' + start + (end ? ':end=' + end : '') + ',';
    }

    // Apply volume adjustment
    if (track.volume !== 1.0) {
      filterChain += 'volume=' + track.volume + ',';
    }

    // Apply fade in
    if (track.fadeIn) {
      const fadeDuration = track.fadeIn / 1000;
      filterChain += 'afade=t=in:st=0:d=' + fadeDuration + ',';
    }

    // Apply fade out
    if (track.fadeOut && track.duration) {
      const fadeStart = (track.duration - track.fadeOut) / 1000;
      const fadeDuration = track.fadeOut / 1000;
      filterChain += 'afade=t=out:st=' + fadeStart + ':d=' + fadeDuration + ',';
    }

    // Apply delay to align with startTime
    if (track.startTime > 0) {
      const delayMs = track.startTime;
      filterChain += 'adelay=' + delayMs + '|' + delayMs + ',';
    }

    // Remove trailing comma and add output label
    filterChain = filterChain.replace(/,$/, '');
    filterChain += '[a' + index + ']';

    filters.push(filterChain);
    mixInputs.push('[a' + index + ']');
  });

  // Combine all audio tracks
  const mixFilter = mixInputs.length > 1
    ? mixInputs.join('') + 'amix=inputs=' + mixInputs.length + ':duration=longest[aout]'
    : mixInputs[0] + 'acopy[aout]';

  filters.push(mixFilter);

  return filters.join(';');
}

/**
 * Mix multiple audio tracks into a single output file
 * @param tracks Array of audio tracks
 * @param outputPath Output audio file path
 * @param sampleRate Output sample rate (default: 44100)
 * @returns Promise that resolves when mixing is complete
 */
export function mixAudioTracks(
  tracks: AudioTrack[],
  outputPath: string,
  sampleRate = 44100
): Promise<void> {
  return new Promise((resolve, reject) => {
    if (tracks.length === 0) {
      reject(new Error('No audio tracks provided'));
      return;
    }

    const command = ffmpeg();

    // Add all input files
    tracks.forEach((track) => {
      command.input(track.path);
    });

    // Generate and apply filter complex
    const filterGraph = generateAudioFilterGraph(tracks);
    command.complexFilter(filterGraph);

    // Set output options
    command
      .audioCodec('aac')
      .audioFrequency(sampleRate)
      .audioBitrate('192k')
      .outputOptions(['-map', '[aout]'])
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', (err) => reject(err))
      .run();
  });
}

/**
 * Extract audio from a video file
 * @param inputPath Input video file path
 * @param outputPath Output audio file path
 * @param format Output format (mp3, aac, wav, etc.)
 * @returns Promise that resolves when extraction is complete
 */
export function extractAudio(
  inputPath: string,
  outputPath: string,
  format: 'mp3' | 'aac' | 'wav' | 'ogg' = 'aac'
): Promise<void> {
  return new Promise((resolve, reject) => {
    const codecMap = {
      mp3: 'libmp3lame',
      aac: 'aac',
      wav: 'pcm_s16le',
      ogg: 'libvorbis',
    };

    ffmpeg(inputPath)
      .noVideo()
      .audioCodec(codecMap[format])
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', (err) => reject(err))
      .run();
  });
}

/**
 * Normalize audio volume
 * @param inputPath Input audio file path
 * @param outputPath Output audio file path
 * @param targetLevel Target loudness level in dB (default: -16 LUFS)
 * @returns Promise that resolves when normalization is complete
 */
export function normalizeAudio(
  inputPath: string,
  outputPath: string,
  targetLevel = -16
): Promise<void> {
  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .audioFilters('loudnorm=I=' + targetLevel + ':TP=-1.5:LRA=11')
      .output(outputPath)
      .on('end', () => resolve())
      .on('error', (err) => reject(err))
      .run();
  });
}
