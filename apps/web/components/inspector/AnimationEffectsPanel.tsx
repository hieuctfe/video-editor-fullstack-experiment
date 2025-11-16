/**
 * Animation Effects Panel
 *
 * Integrates effect library and configurator in the inspector panel
 */

'use client';

import React, { useState, useRef } from 'react';
import { useEditorStore } from '../../stores/editor';
import { EffectLibraryPanel, EffectConfigurator } from '@video-editor/ui-kit';
import {
  createDefaultEffect,
  type AnimationEffect,
} from '@video-editor/core';

export function AnimationEffectsPanel() {
  const project = useEditorStore((state) => state.project);
  const selectedLayerId = useEditorStore((state) => state.selectedLayerId);
  const addAnimationEffect = useEditorStore((state) => state.addAnimationEffect);
  const updateAnimationEffect = useEditorStore((state) => state.updateAnimationEffect);
  const removeAnimationEffect = useEditorStore((state) => state.removeAnimationEffect);
  const reorderAnimationEffects = useEditorStore((state) => state.reorderAnimationEffects);
  const playhead = useEditorStore((state) => state.playhead);

  const [showLibrary, setShowLibrary] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  if (!project || !selectedLayerId) {
    return (
      <div className="p-4 text-sm text-gray-500 text-center">
        Select a layer to add animation effects
      </div>
    );
  }

  const selectedLayer = project.layers.find((layer) => layer.id === selectedLayerId);

  if (!selectedLayer) {
    return null;
  }

  const layerAnimations = selectedLayer.animations || [];

  const handleSelectEffect = (effectType: AnimationEffect['type']) => {
    // Create effect starting at current playhead position (converted to seconds)
    const startTime = playhead / 1000;
    const newEffect = createDefaultEffect(effectType, selectedLayerId, startTime);
    addAnimationEffect(selectedLayerId, newEffect);
    setShowLibrary(false);
  };

  const handleUpdateEffect = (effect: AnimationEffect) => {
    updateAnimationEffect(selectedLayerId, effect.id, effect);
  };

  const handleRemoveEffect = (effectId: string) => {
    removeAnimationEffect(selectedLayerId, effectId);
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    // Reorder the effects
    const newEffects = [...layerAnimations];
    const draggedEffect = newEffects[draggedIndex];
    newEffects.splice(draggedIndex, 1);
    newEffects.splice(index, 0, draggedEffect);

    reorderAnimationEffects(selectedLayerId, newEffects);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  return (
    <div className="animation-effects-panel">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 p-3 border-b">
        <h3 className="text-sm font-semibold">Animation Effects</h3>
        <button
          onClick={() => setShowLibrary(!showLibrary)}
          className="px-3 py-1.5 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          {showLibrary ? 'Close Library' : '+ Add Effect'}
        </button>
      </div>

      {/* Effect Library (toggle) */}
      {showLibrary && (
        <div className="p-3 bg-gray-50 border-b">
          <EffectLibraryPanel
            onSelectEffect={handleSelectEffect}
            compatibleLayerType={selectedLayer.type}
            className="bg-white rounded-lg p-3"
          />
        </div>
      )}

      {/* Applied Effects List */}
      <div className="p-3 space-y-3 overflow-y-auto max-h-96">
        {layerAnimations.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm">
            <svg
              className="w-12 h-12 mx-auto mb-2 text-gray-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z"
              />
            </svg>
            <p>No animation effects added yet</p>
            <p className="text-xs mt-1">Click "+ Add Effect" to get started</p>
          </div>
        ) : (
          layerAnimations.map((effect, index) => (
            <div
              key={effect.id}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={`cursor-move transition-opacity ${
                draggedIndex === index ? 'opacity-50' : 'opacity-100'
              }`}
            >
              <div className="flex items-start gap-2">
                {/* Drag handle icon */}
                <div className="mt-5 text-gray-400 hover:text-gray-600">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M7 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 2zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 14zm6-8a2 2 0 1 0-.001-4.001A2 2 0 0 0 13 6zm0 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 14z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <EffectConfigurator
                    effect={effect}
                    onChange={handleUpdateEffect}
                    onRemove={() => handleRemoveEffect(effect.id)}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Info footer */}
      {layerAnimations.length > 0 && (
        <div className="p-3 border-t bg-blue-50 text-xs text-blue-700">
          <div className="flex items-start gap-2">
            <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            <p>
              Effects are compiled to keyframes and applied during rendering.
              Preview updates in real-time. Drag to reorder effects.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
