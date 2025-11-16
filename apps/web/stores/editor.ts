import { create } from 'zustand';
import type { Project, Layer, AnimationEffect } from '@video-editor/core';

interface HistoryState {
  past: Project[];
  future: Project[];
}

interface EditorState {
  // Current project
  project: Project | null;

  // Selection state
  selectedLayerId: string | null;
  selectedTrackId: string | null;

  // Playback state
  playhead: number; // Current time in milliseconds
  isPlaying: boolean;

  // Unsaved changes
  hasUnsavedChanges: boolean;

  // History for undo/redo
  history: HistoryState;

  // Actions
  setProject: (project: Project | null) => void;
  updateProject: (updates: Partial<Project>) => void;

  selectLayer: (layerId: string | null) => void;
  selectTrack: (trackId: string | null) => void;

  setPlayhead: (time: number) => void;
  setIsPlaying: (playing: boolean) => void;

  markUnsaved: () => void;
  markSaved: () => void;

  // Layer operations
  addLayer: (layer: Layer) => void;
  updateLayer: (layerId: string, updates: Partial<Layer>) => void;
  removeLayer: (layerId: string) => void;
  reorderLayers: (layers: Layer[]) => void;

  // Clip operations
  updateClip: (trackId: string, clipId: string, updates: any) => void;

  // Animation effect operations
  addAnimationEffect: (layerId: string, effect: AnimationEffect) => void;
  updateAnimationEffect: (layerId: string, effectId: string, updates: Partial<AnimationEffect>) => void;
  removeAnimationEffect: (layerId: string, effectId: string) => void;
  reorderAnimationEffects: (layerId: string, effects: AnimationEffect[]) => void;

  // History operations
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

// Helper function to save current state to history
const saveToHistory = (state: EditorState): HistoryState => {
  if (!state.project) return state.history;

  return {
    past: [...state.history.past, JSON.parse(JSON.stringify(state.project))].slice(-50), // Keep last 50 states
    future: [], // Clear future when new action is performed
  };
};

export const useEditorStore = create<EditorState>((set, get) => ({
  project: null,
  selectedLayerId: null,
  selectedTrackId: null,
  playhead: 0,
  isPlaying: false,
  hasUnsavedChanges: false,
  history: {
    past: [],
    future: [],
  },

  setProject: (project) =>
    set({
      project,
      hasUnsavedChanges: false,
      history: { past: [], future: [] }, // Reset history when loading new project
    }),
  
  updateProject: (updates) =>
    set((state) => ({
      project: state.project ? { ...state.project, ...updates } : null,
      hasUnsavedChanges: true,
    })),
  
  selectLayer: (layerId) =>
    set({ selectedLayerId: layerId }),
  
  selectTrack: (trackId) =>
    set({ selectedTrackId: trackId }),
  
  setPlayhead: (time) =>
    set({ playhead: time }),
  
  setIsPlaying: (playing) =>
    set({ isPlaying: playing }),
  
  markUnsaved: () =>
    set({ hasUnsavedChanges: true }),
  
  markSaved: () =>
    set({ hasUnsavedChanges: false }),
  
  addLayer: (layer) =>
    set((state) => {
      if (!state.project) return state;

      const history = saveToHistory(state);

      const updatedProject = {
        ...state.project,
        layers: [...state.project.layers, layer],
      };

      // If no tracks exist, create a default video track
      if (updatedProject.tracks.length === 0) {
        updatedProject.tracks = [{
          id: crypto.randomUUID(),
          type: 'video' as const,
          name: 'Video Track 1',
          clips: [],
          muted: false,
          locked: false,
        }];
      }

      // Add a clip to the first track that references this layer
      const firstTrack = updatedProject.tracks[0];
      if (firstTrack) {
        firstTrack.clips.push({
          id: crypto.randomUUID(),
          type: 'image' as const, // Default to image for now
          layerId: layer.id,
          assetId: '', // Will be set later
          startTime: 0,
          duration: layer.duration || 5000,
        });
      }

      return {
        ...state,
        project: updatedProject,
        selectedLayerId: layer.id,
        hasUnsavedChanges: true,
        history,
      };
    }),

  updateLayer: (layerId, updates) =>
    set((state) => {
      if (!state.project) return state;

      const history = saveToHistory(state);

      const updatedLayers = state.project.layers.map((layer) =>
        layer.id === layerId ? { ...layer, ...updates } : layer
      );

      return {
        ...state,
        project: {
          ...state.project,
          layers: updatedLayers,
        },
        hasUnsavedChanges: true,
        history,
      };
    }),

  removeLayer: (layerId) =>
    set((state) => {
      if (!state.project) return state;

      const history = saveToHistory(state);

      // Remove layer from layers array
      const updatedLayers = state.project.layers.filter((layer) => layer.id !== layerId);

      // Remove all clips that reference this layer
      const updatedTracks = state.project.tracks.map((track) => ({
        ...track,
        clips: track.clips.filter((clip) => clip.layerId !== layerId),
      }));

      return {
        ...state,
        project: {
          ...state.project,
          layers: updatedLayers,
          tracks: updatedTracks,
        },
        selectedLayerId: state.selectedLayerId === layerId ? null : state.selectedLayerId,
        hasUnsavedChanges: true,
        history,
      };
    }),

  reorderLayers: (layers) =>
    set((state) => {
      if (!state.project) return state;

      const history = saveToHistory(state);

      return {
        ...state,
        project: {
          ...state.project,
          layers,
        },
        hasUnsavedChanges: true,
        history,
      };
    }),

  updateClip: (trackId, clipId, updates) =>
    set((state) => {
      if (!state.project) return state;

      const history = saveToHistory(state);

      const updatedTracks = state.project.tracks.map((track) => {
        if (track.id !== trackId) return track;

        return {
          ...track,
          clips: track.clips.map((clip) =>
            clip.id === clipId ? { ...clip, ...updates } : clip
          ),
        };
      });

      return {
        ...state,
        project: {
          ...state.project,
          tracks: updatedTracks,
        },
        hasUnsavedChanges: true,
        history,
      };
    }),

  // Animation effect operations
  addAnimationEffect: (layerId, effect) =>
    set((state) => {
      if (!state.project) return state;

      const history = saveToHistory(state);

      const updatedLayers = state.project.layers.map((layer) => {
        if (layer.id !== layerId) return layer;

        return {
          ...layer,
          animations: [...(layer.animations || []), effect],
        };
      });

      return {
        ...state,
        project: {
          ...state.project,
          layers: updatedLayers,
        },
        hasUnsavedChanges: true,
        history,
      };
    }),

  updateAnimationEffect: (layerId, effectId, updates) =>
    set((state) => {
      if (!state.project) return state;

      const history = saveToHistory(state);

      const updatedLayers = state.project.layers.map((layer) => {
        if (layer.id !== layerId) return layer;

        return {
          ...layer,
          animations: (layer.animations || []).map((effect) =>
            effect.id === effectId ? { ...effect, ...updates } : effect
          ),
        };
      });

      return {
        ...state,
        project: {
          ...state.project,
          layers: updatedLayers,
        },
        hasUnsavedChanges: true,
        history,
      };
    }),

  removeAnimationEffect: (layerId, effectId) =>
    set((state) => {
      if (!state.project) return state;

      const history = saveToHistory(state);

      const updatedLayers = state.project.layers.map((layer) => {
        if (layer.id !== layerId) return layer;

        return {
          ...layer,
          animations: (layer.animations || []).filter((effect) => effect.id !== effectId),
        };
      });

      return {
        ...state,
        project: {
          ...state.project,
          layers: updatedLayers,
        },
        hasUnsavedChanges: true,
        history,
      };
    }),

  reorderAnimationEffects: (layerId, effects) =>
    set((state) => {
      if (!state.project) return state;

      const history = saveToHistory(state);

      const updatedLayers = state.project.layers.map((layer) => {
        if (layer.id !== layerId) return layer;

        return {
          ...layer,
          animations: effects,
        };
      });

      return {
        ...state,
        project: {
          ...state.project,
          layers: updatedLayers,
        },
        hasUnsavedChanges: true,
        history,
      };
    }),

  // Undo/Redo operations
  undo: () =>
    set((state) => {
      if (state.history.past.length === 0) return state;

      const previous = state.history.past[state.history.past.length - 1];
      const newPast = state.history.past.slice(0, -1);

      return {
        ...state,
        project: previous,
        history: {
          past: newPast,
          future: state.project ? [JSON.parse(JSON.stringify(state.project)), ...state.history.future] : state.history.future,
        },
        hasUnsavedChanges: true,
      };
    }),

  redo: () =>
    set((state) => {
      if (state.history.future.length === 0) return state;

      const next = state.history.future[0];
      const newFuture = state.history.future.slice(1);

      return {
        ...state,
        project: next,
        history: {
          past: state.project ? [...state.history.past, JSON.parse(JSON.stringify(state.project))] : state.history.past,
          future: newFuture,
        },
        hasUnsavedChanges: true,
      };
    }),

  canUndo: () => {
    const state = get();
    return state.history.past.length > 0;
  },

  canRedo: () => {
    const state = get();
    return state.history.future.length > 0;
  },
}));
