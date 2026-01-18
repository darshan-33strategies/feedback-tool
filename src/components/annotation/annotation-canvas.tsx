'use client';

import { useRef } from 'react';
import { useAnnotationStore } from '@/stores/annotation-store';
import { AnnotationPin } from './annotation-pin';
import { AnnotationInput } from './annotation-input';

interface AnnotationCanvasProps {
  screenUrl: string;
  screenName: string;
}

export function AnnotationCanvas({ screenUrl, screenName }: AnnotationCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    activeTool,
    pendingPosition,
    setPendingPosition,
    getScreenAnnotations,
  } = useAnnotationStore();
  const annotations = getScreenAnnotations();

  function handleClick(e: React.MouseEvent) {
    if (!activeTool || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setPendingPosition({ x, y });
  }

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      className="relative bg-surface-elevated rounded-lg overflow-hidden"
      style={{ cursor: activeTool ? 'crosshair' : 'default' }}
      data-testid="annotation-canvas"
    >
      <img
        src={screenUrl}
        alt={screenName}
        className="w-full h-auto"
        draggable={false}
      />

      {annotations.map((annotation) => (
        <AnnotationPin key={annotation.id} annotation={annotation} />
      ))}

      {pendingPosition && activeTool && (
        <AnnotationInput
          type={activeTool}
          position={pendingPosition}
          onClose={() => setPendingPosition(null)}
        />
      )}
    </div>
  );
}