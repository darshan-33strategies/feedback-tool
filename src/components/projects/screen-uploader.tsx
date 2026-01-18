'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { Spinner } from '@/components/ui/spinner';

interface Screen {
  id: string;
  name: string;
  image_url: string;
  order_index: number;
}

interface ScreenUploaderProps {
  projectId: string;
  screens: Screen[];
}

export function ScreenUploader({ projectId, screens: initialScreens }: ScreenUploaderProps) {
  const [screens, setScreens] = useState<Screen[]>(
    [...initialScreens].sort((a, b) => a.order_index - b.order_index)
  );
  const [uploading, setUploading] = useState(false);
  const [selectedScreen, setSelectedScreen] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const { addToast } = useToast();

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setUploading(true);
    setUploadError(null);

    for (const file of acceptedFiles) {
      try {
        // Upload via API route
        const formData = new FormData();
        formData.append('file', file);
        formData.append('order_index', String(screens.length));

        const response = await fetch(`/api/projects/${projectId}/screens/upload`, {
          method: 'POST',
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          // Show detailed error message
          if (data.error?.includes('bucket')) {
            setUploadError(data.error);
          }
          throw new Error(data.error || 'Failed to upload');
        }

        setScreens(prev => [...prev, data]);
        addToast(`Uploaded ${file.name}`, 'success');
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Upload failed';
        addToast(`Failed to upload ${file.name}: ${message}`, 'error');
      }
    }

    setUploading(false);
  }, [projectId, screens.length, addToast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.png', '.jpg', '.jpeg', '.webp'] },
  });

  async function handleDelete(screenId: string) {
    try {
      const response = await fetch(`/api/projects/${projectId}/screens/${screenId}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete');

      setScreens(prev => prev.filter(s => s.id !== screenId));
      setSelectedScreen(null);
      addToast('Screen deleted', 'info');
    } catch {
      addToast('Failed to delete screen', 'error');
    }
  }

  function moveScreen(index: number, direction: -1 | 1) {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= screens.length) return;

    const newScreens = [...screens];
    [newScreens[index], newScreens[newIndex]] = [newScreens[newIndex], newScreens[index]];

    // Update order indices
    newScreens.forEach((s, i) => {
      s.order_index = i;
    });

    setScreens(newScreens);
    // TODO: Persist order to backend
  }

  const selectedScreenData = screens.find(s => s.id === selectedScreen);

  return (
    <Card className="p-0 overflow-hidden">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-gold/10 text-gold">
            🖼️ Simple Mode
          </span>
          <h2 className="text-lg font-medium text-text-primary">Upload Screens</h2>
        </div>
        <span className="text-sm text-text-muted">{screens.length} screens</span>
      </div>

      <div className="p-4">
        <p className="text-text-muted text-sm mb-4">
          Add prototype screens in the order users will see them. Drag & drop to reorder.
        </p>

        {/* Upload Zone */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors mb-6 ${
            isDragActive ? 'border-gold bg-gold/5' : 'border-border hover:border-text-muted'
          }`}
        >
          <input {...getInputProps()} />
          <div className="w-14 h-14 rounded-lg bg-gold/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl text-gold">↑</span>
          </div>
          {uploading ? (
            <div className="flex items-center justify-center gap-2">
              <Spinner size="sm" />
              <span className="text-text-muted">Uploading...</span>
            </div>
          ) : isDragActive ? (
            <p className="text-gold">Drop images here...</p>
          ) : (
            <>
              <p className="text-text-secondary mb-1">
                Drag and drop images here, or <span className="text-gold">browse</span>
              </p>
              <p className="text-text-muted text-sm">PNG, JPG up to 10MB each</p>
            </>
          )}
        </div>

        {/* Error message */}
        {uploadError && (
          <div className="mb-6 p-4 bg-error/10 border border-error rounded-lg">
            <p className="text-error text-sm font-medium mb-2">Upload Failed</p>
            <p className="text-error/80 text-sm">{uploadError}</p>
          </div>
        )}

        {/* Screen List and Preview */}
        {screens.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Screen List */}
            <div>
              <h3 className="text-sm text-text-muted uppercase tracking-wide mb-3">
                Screens ({screens.length})
              </h3>
              <div className="space-y-2">
                {screens.map((screen, index) => (
                  <div
                    key={screen.id}
                    onClick={() => setSelectedScreen(screen.id)}
                    className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedScreen === screen.id
                        ? 'bg-gold/10 border border-gold'
                        : 'bg-surface-elevated border border-border hover:border-text-muted'
                    }`}
                  >
                    {/* Reorder buttons */}
                    <div className="flex flex-col gap-0.5">
                      <button
                        onClick={(e) => { e.stopPropagation(); moveScreen(index, -1); }}
                        disabled={index === 0}
                        className={`text-xs px-1 ${index === 0 ? 'text-text-disabled' : 'text-text-muted hover:text-text-primary'}`}
                      >
                        ▲
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); moveScreen(index, 1); }}
                        disabled={index === screens.length - 1}
                        className={`text-xs px-1 ${index === screens.length - 1 ? 'text-text-disabled' : 'text-text-muted hover:text-text-primary'}`}
                      >
                        ▼
                      </button>
                    </div>

                    {/* Index */}
                    <span className="text-sm text-text-disabled font-mono w-6">
                      {String(index + 1).padStart(2, '0')}
                    </span>

                    {/* Thumbnail */}
                    <div className="w-12 h-12 rounded bg-background overflow-hidden flex-shrink-0">
                      <img
                        src={screen.image_url}
                        alt={screen.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Name */}
                    <span className="flex-1 text-text-primary text-sm truncate">
                      {screen.name}
                    </span>

                    {/* Delete */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => { e.stopPropagation(); handleDelete(screen.id); }}
                      className="text-text-muted hover:text-error opacity-0 group-hover:opacity-100"
                    >
                      ×
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            {/* Preview */}
            <div>
              <h3 className="text-sm text-text-muted uppercase tracking-wide mb-3">
                Preview
              </h3>
              <div className="bg-background-subtle rounded-lg p-4 flex items-center justify-center min-h-[400px]">
                {selectedScreenData ? (
                  <div className="text-center">
                    {/* Device Frame Preview */}
                    <div className="relative mx-auto" style={{ width: 200 }}>
                      <div className="bg-surface border border-border rounded-[24px] overflow-hidden shadow-lg">
                        {/* Dynamic Island */}
                        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-5 bg-background rounded-full z-10" />

                        {/* Screen Content */}
                        <div className="pt-8 pb-4 px-1">
                          <img
                            src={selectedScreenData.image_url}
                            alt={selectedScreenData.name}
                            className="w-full h-auto rounded-lg"
                          />
                        </div>

                        {/* Home Indicator */}
                        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-20 h-1 bg-text-muted rounded-full" />
                      </div>
                    </div>
                    <p className="text-sm text-text-secondary mt-4">{selectedScreenData.name}</p>
                    <p className="text-xs text-text-muted">
                      Screen {screens.findIndex(s => s.id === selectedScreen) + 1} of {screens.length}
                    </p>
                  </div>
                ) : (
                  <div className="text-center text-text-muted">
                    <div className="text-3xl mb-2">👆</div>
                    <p className="text-sm">Select a screen to preview</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}