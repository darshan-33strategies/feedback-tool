'use client';

import { useEffect, useCallback } from 'react';
import { useAnnotationStore } from '@/stores/annotation-store';
import type { AnnotationType } from '@/types';

const TOOL_SHORTCUTS: Record<string, AnnotationType> = {
  'c': 'comment',
  's': 'suggestion',
  'i': 'issue',
  'l': 'love',
};

interface UseKeyboardShortcutsOptions {
  enabled?: boolean;
  totalScreens?: number;
}

export function useKeyboardShortcuts({
  enabled = true,
  totalScreens = 0,
}: UseKeyboardShortcutsOptions = {}) {
  const {
    setActiveTool,
    activeTool,
    setCurrentScreen,
    currentScreenIndex,
    selectAnnotation,
    selectedId,
  } = useAnnotationStore();

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Don't trigger if typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      // Tool shortcuts
      const lowerKey = e.key.toLowerCase();
      if (TOOL_SHORTCUTS[lowerKey]) {
        e.preventDefault();
        const tool = TOOL_SHORTCUTS[lowerKey];
        setActiveTool(activeTool === tool ? null : tool);
        return;
      }

      // Navigation shortcuts
      switch (e.key) {
        case 'ArrowLeft':
          if (currentScreenIndex > 0) {
            e.preventDefault();
            setCurrentScreen(currentScreenIndex - 1);
          }
          break;
        case 'ArrowRight':
          if (currentScreenIndex < totalScreens - 1) {
            e.preventDefault();
            setCurrentScreen(currentScreenIndex + 1);
          }
          break;
        case 'Escape':
          if (activeTool) {
            e.preventDefault();
            setActiveTool(null);
          } else if (selectedId) {
            e.preventDefault();
            selectAnnotation(null);
          }
          break;
      }
    },
    [
      activeTool,
      setActiveTool,
      currentScreenIndex,
      setCurrentScreen,
      totalScreens,
      selectedId,
      selectAnnotation,
    ]
  );

  useEffect(() => {
    if (!enabled) return;

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, handleKeyDown]);
}