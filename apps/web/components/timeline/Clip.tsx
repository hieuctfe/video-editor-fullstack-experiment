'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useEditorStore } from '../../stores/editor';
import type { Clip as ClipType } from '@video-editor/core';

interface ClipProps {
  clip: ClipType;
  trackId: string;
  zoom: number;
  duration: number;
  timeToPixel: (time: number) => number;
  pixelToTime: (pixel: number) => number;
}

export function Clip({ clip, trackId, timeToPixel, pixelToTime }: ClipProps) {
  const { selectedLayerId, selectLayer, updateClip } = useEditorStore();
  const isSelected = selectedLayerId === clip.layerId;

  const [isDragging, setIsDragging] = useState(false);
  const [isResizingLeft, setIsResizingLeft] = useState(false);
  const [isResizingRight, setIsResizingRight] = useState(false);
  const dragStartX = useRef(0);
  const dragStartTime = useRef(0);
  const dragStartDuration = useRef(0);

  const left = timeToPixel(clip.startTime);
  const width = timeToPixel(clip.duration);

  const handleClipClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    selectLayer(clip.layerId);
  };

  // Handle clip dragging (move)
  const handleMouseDown = (e: React.MouseEvent) => {
    if (isResizingLeft || isResizingRight) return;
    e.stopPropagation();
    selectLayer(clip.layerId);
    setIsDragging(true);
    dragStartX.current = e.clientX;
    dragStartTime.current = clip.startTime;
  };

  // Handle left resize (trim start)
  const handleResizeLeftStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizingLeft(true);
    dragStartX.current = e.clientX;
    dragStartTime.current = clip.startTime;
    dragStartDuration.current = clip.duration;
  };

  // Handle right resize (trim end)
  const handleResizeRightStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizingRight(true);
    dragStartX.current = e.clientX;
    dragStartDuration.current = clip.duration;
  };

  // Global mouse move handler
  const handleMouseMove = useCallback((e: MouseEvent) => {
    const deltaX = e.clientX - dragStartX.current;
    const deltaTime = pixelToTime(deltaX);

    if (isDragging) {
      const newStartTime = Math.max(0, dragStartTime.current + deltaTime);
      updateClip(trackId, clip.id, { startTime: newStartTime });
    } else if (isResizingLeft) {
      const newStartTime = Math.max(0, dragStartTime.current + deltaTime);
      const newDuration = Math.max(100, dragStartDuration.current - deltaTime);
      updateClip(trackId, clip.id, { startTime: newStartTime, duration: newDuration });
    } else if (isResizingRight) {
      const newDuration = Math.max(100, dragStartDuration.current + deltaTime);
      updateClip(trackId, clip.id, { duration: newDuration });
    }
  }, [isDragging, isResizingLeft, isResizingRight, pixelToTime, trackId, clip.id, updateClip]);

  // Global mouse up handler
  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsResizingLeft(false);
    setIsResizingRight(false);
  }, []);

  // Add global listeners when dragging - use useEffect to prevent infinite loop
  useEffect(() => {
    if (isDragging || isResizingLeft || isResizingRight) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizingLeft, isResizingRight, handleMouseMove, handleMouseUp]);

  // Get clip color based on layer type
  const getClipColor = () => {
    // TODO: Get actual layer type from project data
    return 'bg-purple-600';
  };

  return (
    <div
      className={`absolute top-2 h-12 rounded transition-all ${getClipColor()} ${
        isSelected ? 'ring-2 ring-blue-400' : 'hover:brightness-110'
      } ${
        isDragging ? 'cursor-grabbing opacity-75 scale-105' : 'cursor-grab'
      }`}
      style={{
        left: left + 'px',
        width: Math.max(width, 20) + 'px',
      }}
      onMouseDown={handleMouseDown}
      onClick={handleClipClick}
      title={clip.name || 'Unnamed Clip'}
    >
      {/* Clip Content */}
      <div className="px-2 py-1 h-full flex items-center overflow-hidden pointer-events-none">
        <span className="text-xs text-white truncate">{clip.name || 'Clip'}</span>
      </div>

      {/* Trim Handles */}
      {isSelected && (
        <>
          <div
            className={`absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-blue-400 ${
              isResizingLeft ? 'bg-blue-400' : 'bg-white'
            }`}
            onMouseDown={handleResizeLeftStart}
            title="Trim start"
          />
          <div
            className={`absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-blue-400 ${
              isResizingRight ? 'bg-blue-400' : 'bg-white'
            }`}
            onMouseDown={handleResizeRightStart}
            title="Trim end"
          />
        </>
      )}
    </div>
  );
}
