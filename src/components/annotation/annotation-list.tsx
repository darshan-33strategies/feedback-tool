'use client';

import { useAnnotationStore } from '@/stores/annotation-store';
import { ANNOTATION_TOOLS } from '@/types';
import { cn } from '@/lib/utils';

export function AnnotationList() {
  const { annotations, selectedId, selectAnnotation, removeAnnotation } = useAnnotationStore();

  if (annotations.length === 0) {
    return (
      <div className="p-4 text-center text-text-muted text-sm">
        No feedback yet. Click on the screen to add annotations.
      </div>
    );
  }

  return (
    <div className="p-4 space-y-3">
      <h3 className="text-sm font-medium text-text-secondary">Your Feedback</h3>
      {annotations.map((annotation) => {
        const tool = ANNOTATION_TOOLS[annotation.type];
        return (
          <div
            key={annotation.id}
            onClick={() => selectAnnotation(annotation.id)}
            className={cn(
              'p-3 rounded-lg cursor-pointer transition-colors',
              selectedId === annotation.id
                ? 'bg-gold/10 border border-gold/30'
                : 'bg-surface-elevated hover:bg-surface'
            )}
          >
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <span>{tool.icon}</span>
                <span className="text-xs text-text-muted">Screen {annotation.screenIndex + 1}</span>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeAnnotation(annotation.id);
                }}
                className="text-text-muted hover:text-error text-sm"
              >
                x
              </button>
            </div>
            <p className="text-sm text-text-primary line-clamp-2">{annotation.text}</p>
          </div>
        );
      })}
    </div>
  );
}