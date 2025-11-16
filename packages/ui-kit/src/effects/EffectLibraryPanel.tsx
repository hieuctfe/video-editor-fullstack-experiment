/**
 * Effect Library Panel
 *
 * Displays available animation effect presets organized by category
 */

import { useState } from 'react';
import type { EffectMetadata, AnimationEffect } from '@video-editor/core';
import {
  ALL_EFFECT_PRESETS,
  TRANSFORM_EFFECT_PRESETS,
  TEXT_EFFECT_PRESETS
} from '@video-editor/core';

export interface EffectLibraryPanelProps {
  onSelectEffect: (effectType: AnimationEffect['type']) => void;
  compatibleLayerType?: 'shape' | 'text' | 'image' | 'video';
  className?: string;
}

export function EffectLibraryPanel({
  onSelectEffect,
  compatibleLayerType,
  className = '',
}: EffectLibraryPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'transform' | 'text'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter effects by category and search
  const filteredEffects = ALL_EFFECT_PRESETS.filter((effect) => {
    // Filter by category
    if (selectedCategory !== 'all' && effect.category !== selectedCategory) {
      return false;
    }

    // Filter by layer compatibility
    if (compatibleLayerType && !effect.compatibleLayerTypes.includes(compatibleLayerType)) {
      return false;
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        effect.displayName.toLowerCase().includes(query) ||
        effect.description.toLowerCase().includes(query)
      );
    }

    return true;
  });

  return (
    <div className={`effect-library-panel ${className}`}>
      {/* Header */}
      <div className="effect-library-header">
        <h3 className="text-sm font-semibold mb-2">Animation Effects</h3>

        {/* Search */}
        <input
          type="text"
          placeholder="Search effects..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Category Tabs */}
      <div className="effect-library-tabs flex gap-2 mt-3 mb-3">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
            selectedCategory === 'all'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All ({ALL_EFFECT_PRESETS.length})
        </button>
        <button
          onClick={() => setSelectedCategory('transform')}
          className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
            selectedCategory === 'transform'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Transform ({TRANSFORM_EFFECT_PRESETS.length})
        </button>
        <button
          onClick={() => setSelectedCategory('text')}
          className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
            selectedCategory === 'text'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          Text ({TEXT_EFFECT_PRESETS.length})
        </button>
      </div>

      {/* Effect Grid */}
      <div className="effect-library-grid grid grid-cols-2 gap-2 overflow-y-auto max-h-96">
        {filteredEffects.length === 0 ? (
          <div className="col-span-2 text-center py-8 text-gray-500 text-sm">
            {searchQuery ? 'No effects match your search' : 'No compatible effects'}
          </div>
        ) : (
          filteredEffects.map((effect) => (
            <EffectCard
              key={effect.type}
              effect={effect}
              onClick={() => onSelectEffect(effect.type)}
            />
          ))
        )}
      </div>
    </div>
  );
}

interface EffectCardProps {
  effect: EffectMetadata;
  onClick: () => void;
}

function EffectCard({ effect, onClick }: EffectCardProps) {
  return (
    <button
      onClick={onClick}
      className="effect-card p-3 border border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-all text-left group"
    >
      {/* Icon placeholder */}
      <div className="effect-icon w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg mb-2 flex items-center justify-center text-white font-bold text-lg">
        {effect.displayName.charAt(0)}
      </div>

      {/* Name */}
      <div className="effect-name font-medium text-sm mb-1 group-hover:text-blue-600">
        {effect.displayName}
      </div>

      {/* Description */}
      <div className="effect-description text-xs text-gray-500 line-clamp-2">
        {effect.description}
      </div>

      {/* Category badge */}
      <div className="mt-2">
        <span className={`inline-block px-2 py-0.5 text-xs rounded-full ${
          effect.category === 'transform'
            ? 'bg-purple-100 text-purple-700'
            : 'bg-green-100 text-green-700'
        }`}>
          {effect.category}
        </span>
      </div>
    </button>
  );
}
