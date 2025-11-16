'use client';

import { useRef, useState } from 'react';
import { useEditorStore } from '../../stores/editor';
import { Track } from './Track';

export function Timeline() {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { project, playhead, setPlayhead, isPlaying, setIsPlaying } = useEditorStore();
  const [zoom, setZoom] = useState(1);

  if (!project) return null;

  const duration = project.settings.duration;
  const framerate = project.settings.framerate;

  const TRACK_LABEL_WIDTH = 192; // Width of track label area in pixels (w-48 = 192px)

  // Convert time to pixel position
  const timeToPixel = (time: number) => {
    return (time / duration) * 800 * zoom;
  };

  // Convert pixel to time
  const pixelToTime = (pixel: number) => {
    return (pixel / (800 * zoom)) * duration;
  };

  // Handle scrubbing - only on the ruler area
  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const time = pixelToTime(x);
    setPlayhead(Math.max(0, Math.min(duration, time)));
  };

  // Play/Pause toggle
  const togglePlayback = () => {
    setIsPlaying(!isPlaying);
  };

  // Format time as MM:SS:FF
  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const frames = Math.floor((ms % 1000) / (1000 / framerate));
    
    return minutes.toString().padStart(2, '0') + ':' + 
           seconds.toString().padStart(2, '0') + ':' +
           frames.toString().padStart(2, '0');
  };

  return (
    <div className="h-full flex flex-col">
      {/* Timeline Controls */}
      <div className="h-10 bg-gray-900 border-b border-gray-700 flex items-center px-4 gap-4">
        <button
          onClick={togglePlayback}
          className="bg-blue-600 hover:bg-blue-700 w-8 h-8 rounded flex items-center justify-center"
        >
          {isPlaying ? '⏸' : '▶'}
        </button>
        
        <div className="text-sm font-mono">
          {formatTime(playhead)} / {formatTime(duration)}
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            onClick={() => setZoom(Math.max(0.25, zoom - 0.25))}
            className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm"
          >
            −
          </button>
          <span className="text-sm">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom(Math.min(4, zoom + 0.25))}
            className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm"
          >
            +
          </button>
        </div>
      </div>

      {/* Timeline Content */}
      <div className="flex-1 overflow-auto">
        <div className="relative flex" style={{ minWidth: (TRACK_LABEL_WIDTH + 800 * zoom) + 'px' }}>
          <div className="flex-1">
            {/* Time Ruler */}
            <div className="flex h-8 bg-gray-800 border-b border-gray-700">
              {/* Empty space for track labels */}
              <div className="bg-gray-900 border-r border-gray-700" style={{ width: TRACK_LABEL_WIDTH + 'px' }} />

              {/* Ruler with time markers */}
              <div
                className="relative flex-1 cursor-pointer hover:bg-gray-750"
                onClick={handleRulerClick}
                style={{ minWidth: 800 * zoom + 'px' }}
              >
                {Array.from({ length: Math.ceil(duration / 1000) + 1 }).map((_, i) => (
                  <div
                    key={i}
                    className="absolute top-0 h-full border-l border-gray-600"
                    style={{ left: timeToPixel(i * 1000) + 'px' }}
                  >
                    <span className="text-xs text-gray-400 ml-1">{i}s</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Playhead */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-10 pointer-events-none"
              style={{ left: (TRACK_LABEL_WIDTH + timeToPixel(playhead)) + 'px' }}
            >
              <div className="w-3 h-3 bg-red-500 -ml-1.5 -mt-1" />
            </div>

            {/* Tracks */}
            <div ref={timelineRef} className="relative">
              {project.tracks.map((track) => (
                <Track
                  key={track.id}
                  track={track}
                  zoom={zoom}
                  duration={duration}
                  timeToPixel={timeToPixel}
                  pixelToTime={pixelToTime}
                />
              ))}

              {project.tracks.length === 0 && (
                <div className="h-20 flex items-center justify-center text-gray-500">
                  No tracks yet. Add a layer to get started.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
