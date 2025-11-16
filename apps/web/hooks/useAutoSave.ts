import { useEffect, useRef } from 'react';
import { useEditorStore } from '../stores/editor';
import { useUpdateProject } from '../services/api/projects';

export function useAutoSave(projectId: string, debounceMs = 30000) {
  const { project, hasUnsavedChanges, markSaved } = useEditorStore();
  const updateProject = useUpdateProject();
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Only auto-save if there are unsaved changes
    if (!hasUnsavedChanges || !project) {
      return;
    }

    // Set up new timeout for auto-save
    timeoutRef.current = setTimeout(async () => {
      try {
        await updateProject.mutateAsync({
          id: projectId,
          data: {
            data: project,
          },
        });
        markSaved();
      } catch (error) {
        console.error('Auto-save failed:', error);
      }
    }, debounceMs);

    // Cleanup on unmount
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [hasUnsavedChanges, project, projectId, debounceMs]);

  // Manual save function
  const saveNow = async () => {
    if (!project) return;
    
    try {
      await updateProject.mutateAsync({
        id: projectId,
        data: {
          data: project,
        },
      });
      markSaved();
    } catch (error) {
      console.error('Save failed:', error);
      throw error;
    }
  };

  return {
    isSaving: updateProject.isPending,
    saveNow,
  };
}
