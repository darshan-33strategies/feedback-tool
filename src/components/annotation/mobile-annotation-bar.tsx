'use client';

import { useAnnotationStore } from '@/stores/annotation-store';
import { ANNOTATION_TOOLS, type AnnotationType } from '@/types';
import { cn } from '@/lib/utils';

export function MobileAnnotationBar() {
  const { activeTool, setActiveTool } = useAnnotationStore();

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border p-2 lg:hidden z-30">
      <div className="flex justify-around">
        {(Object.entries(ANNOTATION_TOOLS) as [AnnotationType, typeof ANNOTATION_TOOLS[AnnotationType]][]).map(
          ([type, config]) => (
            <button
              key={type}
              onClick={() => setActiveTool(activeTool === type ? null : type)}
              className={cn(
                'flex flex-col items-center gap-1 p-2 rounded-lg',
                activeTool === type ? 'bg-gold/20 text-gold' : 'text-text-muted'
              )}
            >
              <span className="text-lg">{config.icon}</span>
              <span className="text-xs">{config.label}</span>
            </button>
          )
        )}
      </div>
    </div>
  );
}
