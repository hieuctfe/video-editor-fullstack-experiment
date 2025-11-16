'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useProject } from '../../../services/api/projects';
import { useEditorStore } from '../../../stores/editor';
import { useAutoSave } from '../../../hooks/useAutoSave';
import { usePlayback } from '../../../hooks/usePlayback';
import { useKeyboardShortcuts } from '../../../hooks/useKeyboardShortcuts';
import { PreviewCanvas } from '../../../components/canvas/PreviewCanvas';
import { Timeline } from '../../../components/timeline/Timeline';
import { LayersPanel } from '../../../components/layers/LayersPanel';
import { InspectorPanel } from '../../../components/inspector/InspectorPanel';
import { KeyboardShortcutsHelp } from '../../../components/help/KeyboardShortcutsHelp';
import { ExportDialog } from '../../../components/export/ExportDialog';

export default function EditorPage() {
  const params = useParams();
  const projectId = params.id as string;

  const { data: project, isLoading } = useProject(projectId);
  const { setProject, hasUnsavedChanges, undo, redo, canUndo, canRedo } = useEditorStore();
  const { isSaving, saveNow } = useAutoSave(projectId);
  const [showExportDialog, setShowExportDialog] = useState(false);

  // Initialize playback loop
  usePlayback();

  // Initialize keyboard shortcuts
  useKeyboardShortcuts();

  // Load project into editor state
  useEffect(() => {
    if (project?.data) {
      setProject(project.data);
    }
  }, [project, setProject]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Loading project...</div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white">
      {/* Top Bar */}
      <div className="h-12 bg-gray-800 flex items-center justify-between px-4 border-b border-gray-700">
        <div className="flex items-center gap-4">
          <a href="/projects" className="text-blue-400 hover:text-blue-300">
            ← Back to Projects
          </a>
          <h1 className="text-lg font-semibold">{project?.name}</h1>

          {/* Undo/Redo Buttons */}
          <div className="flex items-center gap-1 ml-4">
            <button
              onClick={undo}
              disabled={!canUndo()}
              className={`px-3 py-1 rounded text-sm ${
                canUndo()
                  ? 'bg-gray-700 hover:bg-gray-600'
                  : 'bg-gray-800 text-gray-500 cursor-not-allowed'
              }`}
              title="Undo (Ctrl+Z)"
            >
              ↶ Undo
            </button>
            <button
              onClick={redo}
              disabled={!canRedo()}
              className={`px-3 py-1 rounded text-sm ${
                canRedo()
                  ? 'bg-gray-700 hover:bg-gray-600'
                  : 'bg-gray-800 text-gray-500 cursor-not-allowed'
              }`}
              title="Redo (Ctrl+Shift+Z)"
            >
              ↷ Redo
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {isSaving && <span className="text-sm text-gray-400">Saving...</span>}
          {hasUnsavedChanges && (
            <button
              onClick={saveNow}
              className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm"
            >
              Save Now
            </button>
          )}
          <button
            onClick={() => setShowExportDialog(true)}
            className="bg-green-600 hover:bg-green-700 px-3 py-1 rounded text-sm"
            title="Export Video"
          >
            📹 Export
          </button>
          <KeyboardShortcutsHelp />
        </div>
      </div>

      {/* Export Dialog */}
      {showExportDialog && (
        <ExportDialog
          projectId={projectId}
          onClose={() => setShowExportDialog(false)}
        />
      )}

      {/* Main Editor Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Layers Panel */}
        <div className="w-64 bg-gray-800 border-r border-gray-700 overflow-y-auto">
          <LayersPanel />
        </div>

        {/* Center - Canvas & Timeline */}
        <div className="flex-1 flex flex-col">
          {/* Canvas Area */}
          <div className="flex-1 bg-gray-950 flex items-center justify-center overflow-hidden">
            <PreviewCanvas />
          </div>

          {/* Timeline */}
          <div className="h-64 bg-gray-800 border-t border-gray-700">
            <Timeline />
          </div>
        </div>

        {/* Right Sidebar - Inspector Panel */}
        <div className="w-80 bg-gray-800 border-l border-gray-700 overflow-y-auto">
          <InspectorPanel />
        </div>
      </div>
    </div>
  );
}
