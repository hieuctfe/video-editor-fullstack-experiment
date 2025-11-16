'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import { useEditorStore } from '../../stores/editor';
import type { Layer } from '@video-editor/core';

interface TransformHandlesProps {
  canvasWidth: number;
  canvasHeight: number;
}

export function TransformHandles({ canvasWidth, canvasHeight }: TransformHandlesProps) {
  const { project, selectedLayerId, updateLayer } = useEditorStore();
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const dragType = useRef<'move' | 'scale' | 'rotate' | null>(null);

  // Find selected layer
  const selectedLayer = project && selectedLayerId
    ? project.layers.find((l) => l.id === selectedLayerId)
    : null;

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !selectedLayer || !dragType.current) return;

    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;

    if (dragType.current === 'move') {
      updateLayer(selectedLayer.id, {
        transform: {
          ...selectedLayer.transform,
          position: {
            x: selectedLayer.transform.position.x + deltaX,
            y: selectedLayer.transform.position.y + deltaY,
          },
        },
      });
    } else if (dragType.current === 'rotate') {
      // Calculate rotation angle from center
      const angle = Math.atan2(deltaY, deltaX) * (180 / Math.PI);
      updateLayer(selectedLayer.id, {
        transform: {
          ...selectedLayer.transform,
          rotation: selectedLayer.transform.rotation + angle * 0.5,
        },
      });
    }

    setDragStart({ x: e.clientX, y: e.clientY });
  }, [isDragging, selectedLayer, dragStart, updateLayer]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    dragType.current = null;
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Early return after all hooks
  if (!selectedLayer || !selectedLayer.visible) return null;

  // Get layer dimensions
  const width = selectedLayer.dimensions?.width || 200;
  const height = selectedLayer.dimensions?.height || 200;

  // Convert layer position to canvas coordinates
  const centerX = canvasWidth / 2;
  const centerY = canvasHeight / 2;
  const layerX = centerX + selectedLayer.transform.position.x;
  const layerY = centerY + selectedLayer.transform.position.y;

  // Calculate bounding box corners accounting for scale
  const scaleX = selectedLayer.transform.scale.x;
  const scaleY = selectedLayer.transform.scale.y;
  const scaledWidth = width * scaleX;
  const scaledHeight = height * scaleY;

  // Anchor point offset
  const anchorOffsetX = width * selectedLayer.transform.anchor.x * scaleX;
  const anchorOffsetY = height * selectedLayer.transform.anchor.y * scaleY;

  // Bounding box (before rotation)
  const left = layerX - anchorOffsetX;
  const top = layerY - anchorOffsetY;
  const right = left + scaledWidth;
  const bottom = top + scaledHeight;

  // Handle positions (8 handles around the bounding box)
  const handles = [
    { id: 'tl', x: left, y: top, cursor: 'nwse-resize' },
    { id: 'tr', x: right, y: top, cursor: 'nesw-resize' },
    { id: 'bl', x: left, y: bottom, cursor: 'nesw-resize' },
    { id: 'br', x: right, y: bottom, cursor: 'nwse-resize' },
    { id: 't', x: (left + right) / 2, y: top, cursor: 'ns-resize' },
    { id: 'b', x: (left + right) / 2, y: bottom, cursor: 'ns-resize' },
    { id: 'l', x: left, y: (top + bottom) / 2, cursor: 'ew-resize' },
    { id: 'r', x: right, y: (top + bottom) / 2, cursor: 'ew-resize' },
  ];

  // Rotation handle (above the top center)
  const rotationHandle = {
    x: (left + right) / 2,
    y: top - 30,
    cursor: 'grab',
  };

  const handleMouseDown = (e: React.MouseEvent, type: 'move' | 'scale' | 'rotate') => {
    e.stopPropagation();
    setIsDragging(true);
    dragType.current = type;
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      width={canvasWidth}
      height={canvasHeight}
      style={{ zIndex: 100 }}
    >
      {/* Bounding box */}
      <rect
        x={left}
        y={top}
        width={scaledWidth}
        height={scaledHeight}
        fill="none"
        stroke="#3b82f6"
        strokeWidth="2"
        strokeDasharray="5,5"
        className="pointer-events-none"
      />

      {/* Drag area (entire bounding box) */}
      <rect
        x={left}
        y={top}
        width={scaledWidth}
        height={scaledHeight}
        fill="transparent"
        className="pointer-events-auto cursor-move"
        onMouseDown={(e) => handleMouseDown(e, 'move')}
      />

      {/* Scale handles */}
      {handles.map((handle) => (
        <g key={handle.id}>
          <circle
            cx={handle.x}
            cy={handle.y}
            r="6"
            fill="white"
            stroke="#3b82f6"
            strokeWidth="2"
            className="pointer-events-auto"
            style={{ cursor: handle.cursor }}
            onMouseDown={(e) => handleMouseDown(e, 'scale')}
          />
        </g>
      ))}

      {/* Rotation handle */}
      <g>
        <line
          x1={(left + right) / 2}
          y1={top}
          x2={rotationHandle.x}
          y2={rotationHandle.y}
          stroke="#3b82f6"
          strokeWidth="2"
          className="pointer-events-none"
        />
        <circle
          cx={rotationHandle.x}
          cy={rotationHandle.y}
          r="8"
          fill="white"
          stroke="#3b82f6"
          strokeWidth="2"
          className="pointer-events-auto"
          style={{ cursor: isDragging && dragType.current === 'rotate' ? 'grabbing' : 'grab' }}
          onMouseDown={(e) => handleMouseDown(e, 'rotate')}
        />
        <text
          x={rotationHandle.x}
          y={rotationHandle.y + 4}
          textAnchor="middle"
          fontSize="10"
          fill="#3b82f6"
          className="pointer-events-none select-none"
        >
          ↻
        </text>
      </g>

      {/* Center anchor point indicator */}
      <circle
        cx={layerX}
        cy={layerY}
        r="4"
        fill="#ef4444"
        stroke="white"
        strokeWidth="1"
        className="pointer-events-none"
      />
    </svg>
  );
}
