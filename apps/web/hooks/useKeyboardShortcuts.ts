import { useEffect } from 'react';
import { useEditorStore } from '../stores/editor';

export function useKeyboardShortcuts() {
  const { selectedLayerId, removeLayer, project, undo, redo } = useEditorStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check if we're typing in an input/textarea
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return;
      }

      // Delete key
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedLayerId) {
        e.preventDefault();
        removeLayer(selectedLayerId);
      }

      // Space key - play/pause
      if (e.key === ' ' && !e.repeat) {
        e.preventDefault();
        const { isPlaying, setIsPlaying } = useEditorStore.getState();
        setIsPlaying(!isPlaying);
      }

      // Escape key - deselect
      if (e.key === 'Escape') {
        e.preventDefault();
        useEditorStore.getState().selectLayer(null);
      }

      // Ctrl/Cmd + S - save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        // Auto-save is already handled by useAutoSave
        console.log('Project auto-saves automatically');
      }

      // Ctrl/Cmd + D - duplicate layer
      if ((e.ctrlKey || e.metaKey) && e.key === 'd' && selectedLayerId) {
        e.preventDefault();
        const layer = project?.layers.find((l) => l.id === selectedLayerId);
        if (layer) {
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
          useEditorStore.getState().addLayer(duplicatedLayer);
        }
      }

      // Ctrl/Cmd + Z - undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      }

      // Ctrl/Cmd + Shift + Z OR Ctrl/Cmd + Y - redo
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        redo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedLayerId, project, removeLayer, undo, redo]);
}
