'use client';

import { useState, useRef, useEffect } from 'react';
import { useAnnotationStore } from '@/stores/annotation-store';
import { ANNOTATION_TOOLS, type AnnotationType } from '@/types';
import { Button } from '@/components/ui/button';

interface AnnotationInputProps {
  type: AnnotationType;
  position: { x: number; y: number };
  onClose: () => void;
}

export function AnnotationInput({ type, position, onClose }: AnnotationInputProps) {
  const [text, setText] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { addAnnotation, currentScreenIndex } = useAnnotationStore();
  const tool = ANNOTATION_TOOLS[type];

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;

    addAnnotation({
      responseId: '', // Will be set on submission
      type,
      screenIndex: currentScreenIndex,
      x: position.x,
      y: position.y,
      text: text.trim(),
    });
    onClose();
  }

  return (
    <div
      className="absolute z-20 bg-surface border border-border rounded-lg p-4 w-72"
      style={{
        left: `${Math.min(position.x, 70)}%`,
        top: `${position.y}%`,
      }}
    >
      <form onSubmit={handleSubmit}>
        <div className="flex items-center gap-2 mb-3">
          <span style={{ color: tool.color }}>{tool.icon}</span>
          <span className="text-sm text-text-secondary">{tool.label}</span>
        </div>
        <textarea
          ref={inputRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`What's your ${type}?`}
          className="w-full p-2 bg-background border border-border rounded-md text-text-primary text-sm resize-none focus:outline-none focus:ring-2 focus:ring-gold"
          rows={3}
        />
        <div className="flex justify-end gap-2 mt-3">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={!text.trim()}>
            Add
          </Button>
        </div>
      </form>
    </div>
  );
}
