'use client';

import { useState } from 'react';

interface ExportDialogProps {
  projectId: string;
  onClose: () => void;
}

export function ExportDialog({ projectId, onClose }: ExportDialogProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportId, setExportId] = useState<string | null>(null);
  const [downloadPath, setDownloadPath] = useState<string | null>(null);

  const [format, setFormat] = useState('mp4');
  const [quality, setQuality] = useState('high');
  const [resolution, setResolution] = useState('1920x1080');

  const handleExport = async () => {
    setIsExporting(true);
    setExportProgress(0);

    try {
      // Start export job
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          settings: { format, quality, resolution },
        }),
      });

      const job = await response.json();
      setExportId(job.id);

      // Poll for progress
      const pollInterval = setInterval(async () => {
        const statusResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/export/${job.id}`
        );
        const status = await statusResponse.json();

        setExportProgress(Math.round(status.progress * 100));

        if (status.status === 'completed') {
          clearInterval(pollInterval);
          const downloadResponse = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}/export/${job.id}/download`
          );
          const downloadData = await downloadResponse.json();
          setDownloadPath(downloadData.path);
          setIsExporting(false);
        } else if (status.status === 'failed') {
          clearInterval(pollInterval);
          setIsExporting(false);
          alert('Export failed: ' + status.error);
        }
      }, 1000);
    } catch (error) {
      console.error('Export error:', error);
      setIsExporting(false);
      alert('Failed to start export');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Export Video</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white"
            disabled={isExporting}
          >
            ✕
          </button>
        </div>

        {!downloadPath ? (
          <>
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium mb-2">Format</label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value)}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  disabled={isExporting}
                >
                  <option value="mp4">MP4</option>
                  <option value="webm">WebM</option>
                  <option value="mov">MOV</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Quality</label>
                <select
                  value={quality}
                  onChange={(e) => setQuality(e.target.value)}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  disabled={isExporting}
                >
                  <option value="low">Low (faster)</option>
                  <option value="medium">Medium</option>
                  <option value="high">High (slower)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Resolution</label>
                <select
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  className="w-full bg-gray-700 border border-gray-600 rounded px-3 py-2"
                  disabled={isExporting}
                >
                  <option value="1920x1080">1920x1080 (1080p)</option>
                  <option value="1280x720">1280x720 (720p)</option>
                  <option value="3840x2160">3840x2160 (4K)</option>
                </select>
              </div>
            </div>

            {isExporting && (
              <div className="mb-6">
                <div className="flex justify-between text-sm mb-2">
                  <span>Exporting...</span>
                  <span>{exportProgress}%</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${exportProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={handleExport}
                disabled={isExporting}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isExporting ? 'Exporting...' : 'Start Export'}
              </button>
              <button
                onClick={onClose}
                disabled={isExporting}
                className="px-4 py-2 border border-gray-600 rounded hover:bg-gray-700 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </>
        ) : (
          <div className="text-center">
            <div className="text-green-500 text-5xl mb-4">✓</div>
            <h3 className="text-lg font-semibold mb-2">Export Complete!</h3>
            <p className="text-sm text-gray-400 mb-4">Your video has been exported successfully.</p>
            <p className="text-xs text-gray-500 mb-6 break-all font-mono bg-gray-900 p-2 rounded">
              {downloadPath}
            </p>
            <button
              onClick={onClose}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
