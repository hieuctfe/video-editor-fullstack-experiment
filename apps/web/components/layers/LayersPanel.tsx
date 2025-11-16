'use client';

import { useState } from 'react';
import { useEditorStore } from '../../stores/editor';
import { LayerItem } from './LayerItem';
import type { Layer } from '@video-editor/core';

export function LayersPanel() {
  const { project, addLayer, reorderLayers } = useEditorStore();
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [draggedLayerId, setDraggedLayerId] = useState<string | null>(null);

  if (!project) return null;

  // Get all layers from project
  const layers = project.layers || [];

  const handleAddLayer = (type: Layer['type']) => {
    const baseProps = {
      id: crypto.randomUUID(),
      name: `New ${type} Layer`,
      visible: true,
      locked: false,
      opacity: 1,
      blendMode: 'normal' as const,
      transform: {
        position: { x: 0, y: 0 },
        scale: { x: 1, y: 1 },
        rotation: 0,
        anchor: { x: 0.5, y: 0.5 },
      },
      effects: [],
      startTime: 0,
      duration: 5000, // 5 seconds default
    };

    let newLayer: Layer;

    switch (type) {
      case 'image':
        newLayer = {
          ...baseProps,
          type: 'image',
          assetId: '',
        };
        break;
      case 'video':
        newLayer = {
          ...baseProps,
          type: 'video',
          assetId: '',
          trimStart: 0,
          trimEnd: 0,
          playbackSpeed: 1,
          volume: 1,
        };
        break;
      case 'shape':
        newLayer = {
          ...baseProps,
          type: 'shape',
          shapeType: 'rectangle',
          fill: { r: 255, g: 0, b: 0, a: 1 },
          dimensions: { width: 200, height: 200 },
        };
        break;
      case 'text':
        newLayer = {
          ...baseProps,
          type: 'text',
          content: 'New Text',
          fontFamily: 'Arial',
          fontSize: 48,
          fontWeight: 400,
          fontStyle: 'normal',
          color: '#ffffff',
          align: 'left',
          verticalAlign: 'top',
          lineHeight: 1.2,
          letterSpacing: 0,
        };
        break;
      default:
        return;
    }

    addLayer(newLayer);
    setShowAddMenu(false);
  };

  const handleDragStart = (layerId: string) => {
    setDraggedLayerId(layerId);
  };

  const handleDragOver = (e: React.DragEvent, targetLayerId: string) => {
    e.preventDefault();

    if (!draggedLayerId || draggedLayerId === targetLayerId) return;

    const draggedIndex = layers.findIndex((l) => l.id === draggedLayerId);
    const targetIndex = layers.findIndex((l) => l.id === targetLayerId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    // Create new array with reordered layers
    const newLayers = [...layers];
    const [draggedLayer] = newLayers.splice(draggedIndex, 1);
    newLayers.splice(targetIndex, 0, draggedLayer);

    reorderLayers(newLayers);
  };

  const handleDragEnd = () => {
    setDraggedLayerId(null);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="h-12 border-b border-gray-700 flex items-center justify-between px-4">
        <h2 className="font-semibold">Layers</h2>
        <div className="relative">
          <button
            onClick={() => setShowAddMenu(!showAddMenu)}
            className="bg-blue-600 hover:bg-blue-700 w-8 h-8 rounded flex items-center justify-center text-xl"
            title="Add Layer"
          >
            +
          </button>

          {/* Add Layer Dropdown */}
          {showAddMenu && (
            <div className="absolute right-0 top-full mt-1 bg-gray-800 border border-gray-700 rounded shadow-lg z-10 min-w-40">
              <button
                onClick={() => handleAddLayer('image')}
                className="w-full px-4 py-2 text-left hover:bg-gray-700 flex items-center gap-2"
              >
                🖼️ Image
              </button>
              <button
                onClick={() => handleAddLayer('video')}
                className="w-full px-4 py-2 text-left hover:bg-gray-700 flex items-center gap-2"
              >
                🎥 Video
              </button>
              <button
                onClick={() => handleAddLayer('shape')}
                className="w-full px-4 py-2 text-left hover:bg-gray-700 flex items-center gap-2"
              >
                ⬛ Shape
              </button>
              <button
                onClick={() => handleAddLayer('text')}
                className="w-full px-4 py-2 text-left hover:bg-gray-700 flex items-center gap-2"
              >
                📝 Text
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Layers List */}
      <div className="flex-1 overflow-y-auto">
        {layers.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-500 text-sm px-4 text-center">
            No layers yet. Click + to add your first layer.
          </div>
        ) : (
          <div className="py-2">
            {layers.map((layer) => (
              <LayerItem
                key={layer.id}
                layer={layer}
                isDragging={draggedLayerId === layer.id}
                onDragStart={() => handleDragStart(layer.id)}
                onDragOver={(e) => handleDragOver(e, layer.id)}
                onDragEnd={handleDragEnd}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
