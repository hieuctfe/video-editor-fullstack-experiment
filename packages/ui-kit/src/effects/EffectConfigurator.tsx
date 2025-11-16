/**
 * Effect Configurator
 *
 * UI for editing animation effect parameters
 */

import type { AnimationEffect, EasingType } from '@video-editor/core';

export interface EffectConfiguratorProps {
  effect: AnimationEffect;
  onChange: (effect: AnimationEffect) => void;
  onRemove?: () => void;
  className?: string;
}

export function EffectConfigurator({
  effect,
  onChange,
  onRemove,
  className = '',
}: EffectConfiguratorProps) {
  const updateEffect = (updates: any) => {
    onChange({ ...effect, ...updates } as AnimationEffect);
  };

  return (
    <div className={`effect-configurator border border-gray-200 rounded-lg p-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="font-medium text-sm">{effect.name}</h4>
          <span className="text-xs text-gray-500">{effect.type}</span>
        </div>
        <div className="flex items-center gap-2">
          {/* Enable/Disable toggle */}
          <button
            onClick={() => updateEffect({ enabled: !effect.enabled })}
            className={`px-2 py-1 text-xs rounded ${
              effect.enabled
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            {effect.enabled ? 'Enabled' : 'Disabled'}
          </button>

          {/* Remove button */}
          {onRemove && (
            <button
              onClick={onRemove}
              className="p-1 text-red-600 hover:bg-red-50 rounded"
              title="Remove effect"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Common parameters */}
      <div className="space-y-3">
        {/* Duration */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Duration (seconds)
          </label>
          <input
            type="number"
            min="0.1"
            max="10"
            step="0.1"
            value={effect.duration}
            onChange={(e) => updateEffect({ duration: parseFloat(e.target.value) })}
            className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Start Time */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Start Time (seconds)
          </label>
          <input
            type="number"
            min="0"
            step="0.1"
            value={effect.startTime}
            onChange={(e) => updateEffect({ startTime: parseFloat(e.target.value) })}
            className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Easing */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Easing
          </label>
          <select
            value={effect.ease}
            onChange={(e) => updateEffect({ ease: e.target.value as EasingType })}
            className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="linear">Linear</option>
            <option value="power1.out">Ease Out</option>
            <option value="power1.in">Ease In</option>
            <option value="power1.inOut">Ease In/Out</option>
            <option value="power2.out">Power 2 Out</option>
            <option value="power2.in">Power 2 In</option>
            <option value="power2.inOut">Power 2 In/Out</option>
            <option value="back.out">Back Out</option>
            <option value="back.in">Back In</option>
            <option value="bounce.out">Bounce Out</option>
            <option value="bounce.in">Bounce In</option>
            <option value="elastic.out">Elastic Out</option>
            <option value="elastic.in">Elastic In</option>
          </select>
        </div>

        {/* Effect-specific parameters */}
        {renderEffectSpecificControls(effect, updateEffect)}
      </div>
    </div>
  );
}

function renderEffectSpecificControls(
  effect: AnimationEffect,
  updateEffect: (updates: any) => void
) {
  switch (effect.type) {
    case 'fade':
      return (
        <>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Direction
            </label>
            <select
              value={effect.direction}
              onChange={(e) => updateEffect({ direction: e.target.value as 'in' | 'out' })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="in">Fade In</option>
              <option value="out">Fade Out</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              From Opacity
            </label>
            <input
              type="number"
              min="0"
              max="1"
              step="0.1"
              value={effect.from ?? (effect.direction === 'in' ? 0 : 1)}
              onChange={(e) => updateEffect({ from: parseFloat(e.target.value) })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              To Opacity
            </label>
            <input
              type="number"
              min="0"
              max="1"
              step="0.1"
              value={effect.to ?? (effect.direction === 'in' ? 1 : 0)}
              onChange={(e) => updateEffect({ to: parseFloat(e.target.value) })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </>
      );

    case 'slide':
      return (
        <>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Direction
            </label>
            <select
              value={effect.direction}
              onChange={(e) => updateEffect({ direction: e.target.value as any })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="left">From Left</option>
              <option value="right">From Right</option>
              <option value="up">From Top</option>
              <option value="down">From Bottom</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Distance (pixels)
            </label>
            <input
              type="number"
              min="0"
              value={effect.distance ?? 200}
              onChange={(e) => updateEffect({ distance: parseInt(e.target.value) })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </>
      );

    case 'scale':
      return (
        <>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Direction
            </label>
            <select
              value={effect.direction}
              onChange={(e) => updateEffect({ direction: e.target.value as 'in' | 'out' })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="in">Scale In</option>
              <option value="out">Scale Out</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              From Scale
            </label>
            <input
              type="number"
              min="0"
              max="5"
              step="0.1"
              value={effect.from ?? (effect.direction === 'in' ? 0 : 1)}
              onChange={(e) => updateEffect({ from: parseFloat(e.target.value) })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              To Scale
            </label>
            <input
              type="number"
              min="0"
              max="5"
              step="0.1"
              value={effect.to ?? (effect.direction === 'in' ? 1 : 0)}
              onChange={(e) => updateEffect({ to: parseFloat(e.target.value) })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </>
      );

    case 'rotate':
      return (
        <>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Direction
            </label>
            <select
              value={effect.direction}
              onChange={(e) => updateEffect({ direction: e.target.value as any })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="clockwise">Clockwise</option>
              <option value="counterclockwise">Counter-clockwise</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Degrees
            </label>
            <input
              type="number"
              min="0"
              max="3600"
              value={effect.degrees}
              onChange={(e) => updateEffect({ degrees: parseInt(e.target.value) })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </>
      );

    case 'bounce':
      return (
        <>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Direction
            </label>
            <select
              value={effect.direction}
              onChange={(e) => updateEffect({ direction: e.target.value as 'in' | 'out' })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="in">Bounce In</option>
              <option value="out">Bounce Out</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Height (pixels)
            </label>
            <input
              type="number"
              min="0"
              value={effect.height ?? 100}
              onChange={(e) => updateEffect({ height: parseInt(e.target.value) })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </>
      );

    case 'elastic':
      return (
        <>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Direction
            </label>
            <select
              value={effect.direction}
              onChange={(e) => updateEffect({ direction: e.target.value as 'in' | 'out' })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="in">Elastic In</option>
              <option value="out">Elastic Out</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Amplitude
            </label>
            <input
              type="number"
              min="0.1"
              max="3"
              step="0.1"
              value={effect.amplitude ?? 1}
              onChange={(e) => updateEffect({ amplitude: parseFloat(e.target.value) })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </>
      );

    case 'typewriter':
      return (
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Characters per Second
          </label>
          <input
            type="number"
            min="1"
            max="50"
            value={effect.charactersPerSecond ?? 10}
            onChange={(e) => updateEffect({ charactersPerSecond: parseInt(e.target.value) })}
            className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      );

    case 'fadePerCharacter':
      return (
        <>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Stagger (seconds)
            </label>
            <input
              type="number"
              min="0.01"
              max="1"
              step="0.01"
              value={effect.stagger ?? 0.05}
              onChange={(e) => updateEffect({ stagger: parseFloat(e.target.value) })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              From
            </label>
            <select
              value={effect.from ?? 'start'}
              onChange={(e) => updateEffect({ from: e.target.value as any })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="start">Start</option>
              <option value="end">End</option>
              <option value="center">Center</option>
            </select>
          </div>
        </>
      );

    case 'slidePerWord':
      return (
        <>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Direction
            </label>
            <select
              value={effect.direction}
              onChange={(e) => updateEffect({ direction: e.target.value as any })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="left">From Left</option>
              <option value="right">From Right</option>
              <option value="up">From Top</option>
              <option value="down">From Bottom</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Stagger (seconds)
            </label>
            <input
              type="number"
              min="0.01"
              max="1"
              step="0.01"
              value={effect.stagger ?? 0.1}
              onChange={(e) => updateEffect({ stagger: parseFloat(e.target.value) })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Distance (pixels)
            </label>
            <input
              type="number"
              min="0"
              value={effect.distance ?? 50}
              onChange={(e) => updateEffect({ distance: parseInt(e.target.value) })}
              className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </>
      );

    case 'blurIn':
      return (
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">
            Blur Amount (pixels)
          </label>
          <input
            type="number"
            min="0"
            max="50"
            value={effect.blurAmount ?? 20}
            onChange={(e) => updateEffect({ blurAmount: parseInt(e.target.value) })}
            className="w-full px-2 py-1.5 text-sm text-gray-900 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      );

    default:
      return null;
  }
}
