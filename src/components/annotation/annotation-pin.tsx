'use client';

import { useState } from 'react';
import { useAnnotationStore } from '@/stores/annotation-store';
import { ANNOTATION_TOOLS, type Annotation } from '@/types';
import { cn } from '@/lib/utils';

interface AnnotationPinProps {
  annotation: Annotation;
}

export function AnnotationPin({ annotation }: AnnotationPinProps) {
  const { selectedId, selectAnnotation, removeAnnotation } = useAnnotationStore();
  const [showDelete, setShowDelete] = useState(false);
  const isSelected = selectedId === annotation.id;
  const tool = ANNOTATION_TOOLS[annotation.type];

  return (
    <div
      className="absolute z-10"
      style={{
        left: `${annotation.x}%`,
        top: `${annotation.y}%`,
        transform: 'translate(-50%, -100%)',
      }}
    >
      <button
        onClick={() => selectAnnotation(isSelected ? null : annotation.id)}
        onMouseEnter={() => setShowDelete(true)}
        onMouseLeave={() => setShowDelete(false)}
        aria-label={`${tool.label} at ${Math.round(annotation.x)}%, ${Math.round(annotation.y)}%`}
        aria-expanded={isSelected}
        className={cn(
          'relative w-8 h-8 rounded-full flex items-center justify-center',
          'transform rotate-45 transition-all',
          isSelected ? 'scale-125' : 'hover:scale-110'
        )}
        style={{ backgroundColor: tool.color }}
      >
        <span className="transform -rotate-45 text-sm">{tool.icon}</span>

        {showDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeAnnotation(annotation.id);
            }}
            aria-label={`Delete ${tool.label}`}
            className="absolute -top-2 -right-2 w-5 h-5 bg-error rounded-full text-white text-xs transform -rotate-45"
          >
            x
          </button>
        )}
      </button>

      {isSelected && (
        <div
          className="absolute top-full left-1/2 -translate-x-1/2 mt-2 p-3 bg-surface rounded-lg border border-border min-w-[200px] max-w-[300px]"
          role="tooltip"
        >
          <div className="flex items-center gap-2 mb-2">
            <span style={{ color: tool.color }}>{tool.icon}</span>
            <span className="text-xs text-text-muted">{tool.label}</span>
          </div>
          <p className="text-sm text-text-primary">{annotation.text}</p>
        </div>
      )}
    </div>
  );
}