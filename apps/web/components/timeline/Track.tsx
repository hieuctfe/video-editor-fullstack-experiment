'use client';

import { useEditorStore } from '../../stores/editor';
import { Clip } from './Clip';
import type { Track as TrackType } from '@video-editor/core';

interface TrackProps {
  track: TrackType;
  zoom: number;
  duration: number;
  timeToPixel: (time: number) => number;
  pixelToTime: (pixel: number) => number;
}

export function Track({ track, zoom, duration, timeToPixel, pixelToTime }: TrackProps) {
  const { selectedTrackId, selectTrack } = useEditorStore();
  const isSelected = selectedTrackId === track.id;

  const handleTrackClick = () => {
    selectTrack(track.id);
  };

  return (
    <div
      className={`border-b border-gray-700 transition-colors ${
        isSelected ? 'bg-blue-900/20' : 'hover:bg-gray-800/50'
      }`}
    >
      <div className="flex">
        {/* Track Label */}
        <div
          className="w-48 p-3 border-r border-gray-700 flex items-center gap-2 cursor-pointer"
          onClick={handleTrackClick}
        >
          <button
            className={`w-6 h-6 flex items-center justify-center rounded ${
              track.muted ? 'bg-gray-700' : 'bg-gray-600'
            }`}
            title={track.muted ? 'Unmute' : 'Mute'}
          >
            {track.muted ? '🔇' : '🔊'}
          </button>
          <button
            className={`w-6 h-6 flex items-center justify-center rounded ${
              track.locked ? 'bg-gray-700' : 'bg-gray-600'
            }`}
            title={track.locked ? 'Unlock' : 'Lock'}
          >
            {track.locked ? '🔒' : '🔓'}
          </button>
          <span className="text-sm truncate flex-1">{track.name}</span>
        </div>

        {/* Track Timeline */}
        <div className="flex-1 relative h-16">
          {track.clips.map((clip) => (
            <Clip
              key={clip.id}
              clip={clip}
              trackId={track.id}
              zoom={zoom}
              duration={duration}
              timeToPixel={timeToPixel}
              pixelToTime={pixelToTime}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
