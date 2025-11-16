/**
 * Frame and time conversion utilities
 */

import type { Timestamp } from '../schema/types';

/**
 * Convert time in milliseconds to frame number
 * @param time Time in milliseconds
 * @param framerate Frames per second
 * @returns Frame number (0-based)
 */
export function timeToFrame(time: Timestamp, framerate: number): number {
  return Math.floor((time / 1000) * framerate);
}

/**
 * Convert frame number to time in milliseconds
 * @param frame Frame number (0-based)
 * @param framerate Frames per second
 * @returns Time in milliseconds
 */
export function frameToTime(frame: number, framerate: number): Timestamp {
  return (frame / framerate) * 1000;
}

/**
 * Convert seconds to milliseconds
 * @param seconds Time in seconds
 * @returns Time in milliseconds
 */
export function secondsToMs(seconds: number): Timestamp {
  return seconds * 1000;
}

/**
 * Convert milliseconds to seconds
 * @param ms Time in milliseconds
 * @returns Time in seconds
 */
export function msToSeconds(ms: Timestamp): number {
  return ms / 1000;
}

/**
 * Format time as MM:SS.mmm
 * @param time Time in milliseconds
 * @returns Formatted time string
 */
export function formatTime(time: Timestamp): string {
  const totalSeconds = Math.floor(time / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const milliseconds = Math.floor(time % 1000);

  const minStr = minutes.toString().padStart(2, '0');
  const secStr = seconds.toString().padStart(2, '0');
  const msStr = milliseconds.toString().padStart(3, '0');
  
  return minStr + ':' + secStr + '.' + msStr;
}

/**
 * Format time as HH:MM:SS.mmm
 * @param time Time in milliseconds
 * @returns Formatted time string with hours
 */
export function formatTimeWithHours(time: Timestamp): string {
  const totalSeconds = Math.floor(time / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const milliseconds = Math.floor(time % 1000);

  const hrStr = hours.toString().padStart(2, '0');
  const minStr = minutes.toString().padStart(2, '0');
  const secStr = seconds.toString().padStart(2, '0');
  const msStr = milliseconds.toString().padStart(3, '0');
  
  return hrStr + ':' + minStr + ':' + secStr + '.' + msStr;
}

/**
 * Parse time string (MM:SS or MM:SS.mmm or HH:MM:SS) to milliseconds
 * @param timeString Time string to parse
 * @returns Time in milliseconds
 */
export function parseTime(timeString: string): Timestamp {
  const parts = timeString.split(':');
  let hours = 0;
  let minutes = 0;
  let seconds = 0;
  let milliseconds = 0;

  if (parts.length === 3) {
    // HH:MM:SS or HH:MM:SS.mmm
    hours = parseInt(parts[0], 10);
    minutes = parseInt(parts[1], 10);
    const secondsParts = parts[2].split('.');
    seconds = parseInt(secondsParts[0], 10);
    if (secondsParts.length > 1) {
      milliseconds = parseInt(secondsParts[1].padEnd(3, '0').substring(0, 3), 10);
    }
  } else if (parts.length === 2) {
    // MM:SS or MM:SS.mmm
    minutes = parseInt(parts[0], 10);
    const secondsParts = parts[1].split('.');
    seconds = parseInt(secondsParts[0], 10);
    if (secondsParts.length > 1) {
      milliseconds = parseInt(secondsParts[1].padEnd(3, '0').substring(0, 3), 10);
    }
  } else {
    throw new Error('Invalid time string format: ' + timeString);
  }

  return hours * 3600000 + minutes * 60000 + seconds * 1000 + milliseconds;
}

/**
 * Snap time to nearest frame
 * @param time Time in milliseconds
 * @param framerate Frames per second
 * @returns Snapped time
 */
export function snapToFrame(time: Timestamp, framerate: number): Timestamp {
  const frame = timeToFrame(time, framerate);
  return frameToTime(frame, framerate);
}

/**
 * Get frame duration in milliseconds
 * @param framerate Frames per second
 * @returns Duration of one frame in milliseconds
 */
export function getFrameDuration(framerate: number): Timestamp {
  return 1000 / framerate;
}

/**
 * Calculate total frames for a duration
 * @param duration Duration in milliseconds
 * @param framerate Frames per second
 * @returns Total number of frames
 */
export function getTotalFrames(duration: Timestamp, framerate: number): number {
  return Math.ceil((duration / 1000) * framerate);
}

/**
 * Check if time aligns with frame boundary
 * @param time Time in milliseconds
 * @param framerate Frames per second
 * @param tolerance Tolerance in milliseconds (default: 1ms)
 * @returns Whether time is on frame boundary
 */
export function isOnFrameBoundary(
  time: Timestamp,
  framerate: number,
  tolerance = 1
): boolean {
  const snapped = snapToFrame(time, framerate);
  return Math.abs(time - snapped) <= tolerance;
}
