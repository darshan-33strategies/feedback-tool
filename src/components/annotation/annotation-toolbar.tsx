'use client';

import { useAnnotationStore } from '@/stores/annotation-store';
import { ANNOTATION_TOOLS, type AnnotationType } from '@/types';
import { cn } from '@/lib/utils';

export function AnnotationToolbar() {
  const { activeTool, setActiveTool, getScreenAnnotations } = useAnnotationStore();
  const annotations = getScreenAnnotations();

  return (
    <div className="flex flex-col gap-2 p-3 bg-surface rounded-lg border border-border">
      {(Object.entries(ANNOTATION_TOOLS) as [AnnotationType, typeof ANNOTATION_TOOLS[AnnotationType]][]).map(
        ([type, config]) => (
          <button
            key={type}
            onClick={() => setActiveTool(activeTool === type ? null : type)}
            aria-pressed={activeTool === type}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-md transition-colors',
              activeTool === type
                ? 'bg-gold/20 text-gold'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'
            )}
          >
            <span aria-hidden="true">{config.icon}</span>
            <span className="text-sm">{config.label}</span>
          </button>
        )
      )}
      <div className="border-t border-border mt-2 pt-2">
        <span className="text-xs text-text-muted">
          {annotations.length} {annotations.length === 1 ? 'note' : 'notes'}
        </span>
      </div>
    </div>
  );
}