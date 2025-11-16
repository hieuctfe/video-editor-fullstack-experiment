'use client';

import { useState } from 'react';
import { useEditorStore } from '../../stores/editor';
import { TransformControls } from './TransformControls';
import { AnimationEffectsPanel } from './AnimationEffectsPanel';
import { AssetUploader } from '../assets/AssetUploader';
import { type Asset } from '../../services/api/assets';
import type { Layer } from '@video-editor/core';

type InspectorTab = 'properties' | 'animations';

export function InspectorPanel() {
  const { project, selectedLayerId, updateLayer } = useEditorStore();
  const [activeTab, setActiveTab] = useState<InspectorTab>('properties');

  if (!project) return null;

  // Find selected layer
  const selectedLayer = selectedLayerId
    ? project.layers.find((layer) => layer.id === selectedLayerId) || null
    : null;

  if (!selectedLayer) {
    return (
      <div className="h-full flex flex-col">
        <div className="h-12 border-b border-gray-700 flex items-center px-4">
          <h2 className="font-semibold">Inspector</h2>
        </div>
        <div className="flex-1 flex items-center justify-center text-gray-500 text-sm px-4 text-center">
          Select a layer to view its properties
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="h-12 border-b border-gray-700 flex items-center px-4">
        <h2 className="font-semibold">Inspector</h2>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-700 flex">
        <button
          onClick={() => setActiveTab('properties')}
          className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'properties'
              ? 'bg-gray-700 text-white border-b-2 border-blue-500'
              : 'text-gray-400 hover:text-white hover:bg-gray-800'
          }`}
        >
          Properties
        </button>
        <button
          onClick={() => setActiveTab('animations')}
          className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'animations'
              ? 'bg-gray-700 text-white border-b-2 border-blue-500'
              : 'text-gray-400 hover:text-white hover:bg-gray-800'
          }`}
        >
          Animations
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'properties' ? (
          <div className="p-4 space-y-6">
            {/* Layer Info */}
          <section>
            <h3 className="text-sm font-semibold mb-3 text-gray-400">Layer</h3>
            <div className="space-y-2">
              <div>
                <label className="text-xs text-gray-400 block mb-1">Name</label>
                <input
                  type="text"
                  value={selectedLayer.name}
                  onChange={(e) => updateLayer(selectedLayer.id, { name: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 block mb-1">Blend Mode</label>
                <select
                  value={selectedLayer.blendMode}
                  onChange={(e) => updateLayer(selectedLayer.id, { blendMode: e.target.value as any })}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                >
                  <option value="normal">Normal</option>
                  <option value="multiply">Multiply</option>
                  <option value="screen">Screen</option>
                  <option value="overlay">Overlay</option>
                  <option value="darken">Darken</option>
                  <option value="lighten">Lighten</option>
                  <option value="color-dodge">Color Dodge</option>
                  <option value="color-burn">Color Burn</option>
                  <option value="hard-light">Hard Light</option>
                  <option value="soft-light">Soft Light</option>
                  <option value="difference">Difference</option>
                  <option value="exclusion">Exclusion</option>
                  <option value="add">Add</option>
                  <option value="subtract">Subtract</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-400 block mb-1">
                  Opacity: {Math.round(selectedLayer.opacity * 100)}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={selectedLayer.opacity * 100}
                  onChange={(e) =>
                    updateLayer(selectedLayer.id, { opacity: parseInt(e.target.value) / 100 })
                  }
                  className="w-full"
                />
              </div>
            </div>
          </section>

          {/* Transform Controls */}
          <TransformControls layer={selectedLayer} />

          {/* Type-Specific Properties */}
          {selectedLayer.type === 'shape' && (
            <section>
              <h3 className="text-sm font-semibold mb-3 text-gray-400">Shape</h3>
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Shape Type</label>
                  <select
                    value={selectedLayer.shapeType}
                    onChange={(e) => updateLayer(selectedLayer.id, { shapeType: e.target.value as any })}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                  >
                    <option value="rectangle">Rectangle</option>
                    <option value="ellipse">Ellipse</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Fill Color</label>
                  <input
                    type="color"
                    value={
                      selectedLayer.fill
                        ? `#${((1 << 24) + (selectedLayer.fill.r << 16) + (selectedLayer.fill.g << 8) + selectedLayer.fill.b).toString(16).slice(1)}`
                        : '#ff0000'
                    }
                    onChange={(e) => {
                      const hex = e.target.value.replace('#', '');
                      const r = parseInt(hex.substring(0, 2), 16);
                      const g = parseInt(hex.substring(2, 4), 16);
                      const b = parseInt(hex.substring(4, 6), 16);
                      updateLayer(selectedLayer.id, {
                        fill: { r, g, b, a: selectedLayer.fill?.a || 1 },
                      });
                    }}
                    className="w-full h-8 bg-gray-700 border border-gray-600 rounded"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Width</label>
                  <input
                    type="number"
                    value={selectedLayer.dimensions?.width || 0}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, {
                        dimensions: {
                          ...selectedLayer.dimensions!,
                          width: parseFloat(e.target.value),
                        },
                      })
                    }
                    className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Height</label>
                  <input
                    type="number"
                    value={selectedLayer.dimensions?.height || 0}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, {
                        dimensions: {
                          ...selectedLayer.dimensions!,
                          height: parseFloat(e.target.value),
                        },
                      })
                    }
                    className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                  />
                </div>
              </div>
            </section>
          )}

          {selectedLayer.type === 'text' && (
            <section>
              <h3 className="text-sm font-semibold mb-3 text-gray-400">Text</h3>
              <div className="space-y-2">
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Content</label>
                  <textarea
                    value={selectedLayer.content || ''}
                    onChange={(e) => updateLayer(selectedLayer.id, { content: e.target.value })}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                    rows={3}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Font Family</label>
                  <select
                    value={selectedLayer.fontFamily || 'Arial'}
                    onChange={(e) => updateLayer(selectedLayer.id, { fontFamily: e.target.value })}
                    className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                  >
                    <option value="Arial">Arial</option>
                    <option value="Helvetica">Helvetica</option>
                    <option value="Times New Roman">Times New Roman</option>
                    <option value="Georgia">Georgia</option>
                    <option value="Courier New">Courier New</option>
                    <option value="Verdana">Verdana</option>
                    <option value="Comic Sans MS">Comic Sans MS</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Font Size</label>
                    <input
                      type="number"
                      value={selectedLayer.fontSize || 48}
                      onChange={(e) =>
                        updateLayer(selectedLayer.id, { fontSize: parseFloat(e.target.value) })
                      }
                      className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Font Weight</label>
                    <select
                      value={selectedLayer.fontWeight || 400}
                      onChange={(e) => updateLayer(selectedLayer.id, { fontWeight: parseInt(e.target.value) })}
                      className="w-full bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                    >
                      <option value="100">Thin</option>
                      <option value="300">Light</option>
                      <option value="400">Normal</option>
                      <option value="600">Semi Bold</option>
                      <option value="700">Bold</option>
                      <option value="900">Black</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Text Align</label>
                  <div className="grid grid-cols-4 gap-1">
                    {['left', 'center', 'right', 'justify'].map((align) => (
                      <button
                        key={align}
                        onClick={() => updateLayer(selectedLayer.id, { align: align as any })}
                        className={`px-2 py-1 rounded text-xs capitalize ${
                          selectedLayer.align === align
                            ? 'bg-blue-600'
                            : 'bg-gray-700 hover:bg-gray-600'
                        }`}
                      >
                        {align}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">Color</label>
                  <input
                    type="color"
                    value={selectedLayer.color || '#ffffff'}
                    onChange={(e) => updateLayer(selectedLayer.id, { color: e.target.value })}
                    className="w-full h-8 bg-gray-700 border border-gray-600 rounded"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">
                    Line Height: {selectedLayer.lineHeight?.toFixed(1) || '1.2'}
                  </label>
                  <input
                    type="range"
                    min="0.5"
                    max="3"
                    step="0.1"
                    value={selectedLayer.lineHeight || 1.2}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, { lineHeight: parseFloat(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 block mb-1">
                    Letter Spacing: {selectedLayer.letterSpacing || 0}px
                  </label>
                  <input
                    type="range"
                    min="-10"
                    max="10"
                    step="0.5"
                    value={selectedLayer.letterSpacing || 0}
                    onChange={(e) =>
                      updateLayer(selectedLayer.id, { letterSpacing: parseFloat(e.target.value) })
                    }
                    className="w-full"
                  />
                </div>
              </div>
            </section>
          )}

          {selectedLayer.type === 'image' && (
            <section>
              <h3 className="text-sm font-semibold mb-3 text-gray-400">Image</h3>
              <div className="space-y-2">
                {selectedLayer.assetId ? (
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Asset ID</label>
                    <p className="text-sm font-mono bg-gray-700 border border-gray-600 rounded px-2 py-1 truncate">
                      {selectedLayer.assetId}
                    </p>
                  </div>
                ) : (
                  <div>
                    <label className="text-xs text-gray-400 block mb-2">Upload Image</label>
                    <AssetUploader
                      acceptedTypes="image/*"
                      label="Upload Image"
                      onAssetUploaded={(asset: Asset) => {
                        updateLayer(selectedLayer.id, {
                          assetId: asset.id,
                          dimensions: asset.width && asset.height ? {
                            width: asset.width,
                            height: asset.height,
                          } : undefined,
                        });
                      }}
                    />
                  </div>
                )}
              </div>
            </section>
          )}

          {selectedLayer.type === 'video' && (
            <section>
              <h3 className="text-sm font-semibold mb-3 text-gray-400">Video</h3>
              <div className="space-y-2">
                {selectedLayer.assetId ? (
                  <div>
                    <label className="text-xs text-gray-400 block mb-1">Asset ID</label>
                    <p className="text-sm font-mono bg-gray-700 border border-gray-600 rounded px-2 py-1 truncate">
                      {selectedLayer.assetId}
                    </p>
                  </div>
                ) : (
                  <div>
                    <label className="text-xs text-gray-400 block mb-2">Upload Video</label>
                    <AssetUploader
                      acceptedTypes="video/*"
                      label="Upload Video"
                      onAssetUploaded={(asset: Asset) => {
                        updateLayer(selectedLayer.id, {
                          assetId: asset.id,
                          dimensions: asset.width && asset.height ? {
                            width: asset.width,
                            height: asset.height,
                          } : undefined,
                        });
                      }}
                    />
                  </div>
                )}
              </div>
            </section>
          )}
          </div>
        ) : (
          <AnimationEffectsPanel />
        )}
      </div>
    </div>
  );
}
