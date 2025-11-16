'use client';

import { useEditorStore } from '../../stores/editor';
import type { Layer } from '@video-editor/core';

interface LayerItemProps {
  layer: Layer;
  isDragging?: boolean;
  onDragStart?: () => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
}

export function LayerItem({
  layer,
  isDragging = false,
  onDragStart,
  onDragOver,
  onDragEnd,
}: LayerItemProps) {
  const { selectedLayerId, selectLayer, updateLayer, removeLayer, addLayer } = useEditorStore();
  const isSelected = selectedLayerId === layer.id;

  const getLayerIcon = () => {
    switch (layer.type) {
      case 'image':
        return '🖼️';
      case 'video':
        return '🎥';
      case 'shape':
        return '⬛';
      case 'text':
        return '📝';
      default:
        return '📄';
    }
  };

  const handleToggleVisibility = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateLayer(layer.id, { visible: !layer.visible });
  };

  const handleToggleLock = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateLayer(layer.id, { locked: !layer.locked });
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Delete layer "${layer.name}"?`)) {
      removeLayer(layer.id);
    }
  };

  const handleDuplicate = (e: React.MouseEvent) => {
    e.stopPropagation();
    const duplicatedLayer = {
      ...layer,
      id: crypto.randomUUID(),
      name: `${layer.name} Copy`,
      transform: {
        ...layer.transform,
        position: {
          x: layer.transform.position.x + 20,
          y: layer.transform.position.y + 20,
        },
      },
    };
    addLayer(duplicatedLayer);
  };

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      className={`px-3 py-2 cursor-grab transition-colors ${
        isDragging ? 'opacity-50' : ''
      } ${
        isSelected
          ? 'bg-blue-600 hover:bg-blue-700'
          : 'hover:bg-gray-700'
      }`}
      onClick={() => selectLayer(layer.id)}
    >
      <div className="flex items-center gap-2">
        {/* Layer Icon */}
        <span className="text-lg">{getLayerIcon()}</span>

        {/* Layer Name */}
        <span className="flex-1 text-sm truncate">{layer.name}</span>

        {/* Layer Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleToggleVisibility}
            className={`w-6 h-6 flex items-center justify-center rounded hover:bg-gray-600 ${
              !layer.visible ? 'opacity-50' : ''
            }`}
            title={layer.visible ? 'Hide' : 'Show'}
          >
            {layer.visible ? '👁️' : '🙈'}
          </button>
          <button
            onClick={handleToggleLock}
            className={`w-6 h-6 flex items-center justify-center rounded hover:bg-gray-600 ${
              layer.locked ? 'opacity-50' : ''
            }`}
            title={layer.locked ? 'Unlock' : 'Lock'}
          >
            {layer.locked ? '🔒' : '🔓'}
          </button>
          <button
            onClick={handleDuplicate}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-blue-600"
            title="Duplicate (Ctrl+D)"
          >
            📋
          </button>
          <button
            onClick={handleDelete}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-red-600"
            title="Delete"
          >
            🗑️
          </button>
        </div>
      </div>

      {/* Opacity Indicator */}
      {layer.opacity < 1 && (
        <div className="mt-1 text-xs text-gray-400">
          Opacity: {Math.round(layer.opacity * 100)}%
        </div>
      )}
    </div>
  );
}
