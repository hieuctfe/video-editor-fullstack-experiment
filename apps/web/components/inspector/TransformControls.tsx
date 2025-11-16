'use client';

import { useEditorStore } from '../../stores/editor';
import type { Layer } from '@video-editor/core';

interface TransformControlsProps {
  layer: Layer;
}

export function TransformControls({ layer }: TransformControlsProps) {
  const { updateLayer, project } = useEditorStore();

  // Get canvas dimensions for positioning
  const canvasWidth = project?.settings.dimensions.width || 1920;
  const canvasHeight = project?.settings.dimensions.height || 1080;
  const halfWidth = canvasWidth / 2;
  const halfHeight = canvasHeight / 2;

  const updateTransform = (updates: Partial<Layer['transform']>) => {
    updateLayer(layer.id, {
      transform: {
        ...layer.transform,
        ...updates,
      },
    });
  };

  return (
    <section>
      <h3 className="text-sm font-semibold mb-3 text-gray-400">Transform</h3>
      <div className="space-y-3">
        {/* Position */}
        <div>
          <label className="text-xs text-gray-400 block mb-1">Position</label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-gray-500">X</label>
              <input
                type="number"
                value={layer.transform.position.x}
                onChange={(e) =>
                  updateTransform({
                    position: {
                      ...layer.transform.position,
                      x: parseFloat(e.target.value) || 0,
                    },
                  })
                }
                className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                step="1"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Y</label>
              <input
                type="number"
                value={layer.transform.position.y}
                onChange={(e) =>
                  updateTransform({
                    position: {
                      ...layer.transform.position,
                      y: parseFloat(e.target.value) || 0,
                    },
                  })
                }
                className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                step="1"
              />
            </div>
          </div>
        </div>

        {/* Scale */}
        <div>
          <label className="text-xs text-gray-400 block mb-1">Scale</label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-gray-500">X</label>
              <input
                type="number"
                value={layer.transform.scale.x}
                onChange={(e) =>
                  updateTransform({
                    scale: {
                      ...layer.transform.scale,
                      x: parseFloat(e.target.value) || 1,
                    },
                  })
                }
                className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                step="0.1"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Y</label>
              <input
                type="number"
                value={layer.transform.scale.y}
                onChange={(e) =>
                  updateTransform({
                    scale: {
                      ...layer.transform.scale,
                      y: parseFloat(e.target.value) || 1,
                    },
                  })
                }
                className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                step="0.1"
              />
            </div>
          </div>
        </div>

        {/* Rotation */}
        <div>
          <label className="text-xs text-gray-400 block mb-1">
            Rotation: {Math.round(layer.transform.rotation)}°
          </label>
          <input
            type="range"
            min="-180"
            max="180"
            value={layer.transform.rotation}
            onChange={(e) =>
              updateTransform({
                rotation: parseFloat(e.target.value),
              })
            }
            className="w-full"
          />
          <input
            type="number"
            value={layer.transform.rotation}
            onChange={(e) =>
              updateTransform({
                rotation: parseFloat(e.target.value) || 0,
              })
            }
            className="w-full mt-1 bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
            step="1"
          />
        </div>

        {/* Anchor Point */}
        <div>
          <label className="text-xs text-gray-400 block mb-1">Anchor Point</label>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-gray-500">X</label>
              <input
                type="number"
                value={layer.transform.anchor.x}
                onChange={(e) =>
                  updateTransform({
                    anchor: {
                      ...layer.transform.anchor,
                      x: parseFloat(e.target.value) || 0,
                    },
                  })
                }
                className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                step="0.1"
                min="0"
                max="1"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Y</label>
              <input
                type="number"
                value={layer.transform.anchor.y}
                onChange={(e) =>
                  updateTransform({
                    anchor: {
                      ...layer.transform.anchor,
                      y: parseFloat(e.target.value) || 0,
                    },
                  })
                }
                className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                step="0.1"
                min="0"
                max="1"
              />
            </div>
          </div>
          <div className="text-xs text-gray-500 mt-1">
            (0.5, 0.5) = center
          </div>
        </div>

        {/* Quick Anchor Presets */}
        <div>
          <label className="text-xs text-gray-400 block mb-1">Quick Anchor</label>
          <div className="grid grid-cols-3 gap-1">
            {[
              { label: 'TL', x: 0, y: 0 },
              { label: 'TC', x: 0.5, y: 0 },
              { label: 'TR', x: 1, y: 0 },
              { label: 'ML', x: 0, y: 0.5 },
              { label: 'MC', x: 0.5, y: 0.5 },
              { label: 'MR', x: 1, y: 0.5 },
              { label: 'BL', x: 0, y: 1 },
              { label: 'BC', x: 0.5, y: 1 },
              { label: 'BR', x: 1, y: 1 },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() =>
                  updateTransform({
                    anchor: { x: preset.x, y: preset.y },
                  })
                }
                className="bg-gray-700 hover:bg-gray-600 border border-gray-600 rounded px-2 py-1 text-xs"
                title={`Anchor: ${preset.label}`}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Anchor = rotation/scale pivot point
          </div>
        </div>

        {/* Quick Position Presets */}
        <div>
          <label className="text-xs text-gray-400 block mb-1">Quick Position (Canvas)</label>
          <div className="grid grid-cols-3 gap-1">
            {[
              { label: 'TL', x: -halfWidth + 100, y: -halfHeight + 100 },
              { label: 'TC', x: 0, y: -halfHeight + 100 },
              { label: 'TR', x: halfWidth - 100, y: -halfHeight + 100 },
              { label: 'ML', x: -halfWidth + 100, y: 0 },
              { label: 'MC', x: 0, y: 0 },
              { label: 'MR', x: halfWidth - 100, y: 0 },
              { label: 'BL', x: -halfWidth + 100, y: halfHeight - 100 },
              { label: 'BC', x: 0, y: halfHeight - 100 },
              { label: 'BR', x: halfWidth - 100, y: halfHeight - 100 },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() =>
                  updateTransform({
                    position: { x: preset.x, y: preset.y },
                  })
                }
                className="bg-gray-600 hover:bg-gray-500 border border-gray-500 rounded px-2 py-1 text-xs"
                title={`Move to canvas ${preset.label}`}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            Moves shape to canvas corners (±100px margin)
          </div>
        </div>
      </div>
    </section>
  );
}
