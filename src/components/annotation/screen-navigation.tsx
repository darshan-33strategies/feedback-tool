'use client';

import { useAnnotationStore } from '@/stores/annotation-store';
import { Button } from '@/components/ui/button';
import type { Screen } from '@/types';

interface ScreenNavigationProps {
  screens: Screen[];
}

export function ScreenNavigation({ screens }: ScreenNavigationProps) {
  const { currentScreenIndex, setCurrentScreen } = useAnnotationStore();

  return (
    <div className="flex items-center justify-between py-4">
      <Button
        variant="ghost"
        onClick={() => setCurrentScreen(currentScreenIndex - 1)}
        disabled={currentScreenIndex === 0}
      >
        ← Previous
      </Button>

      <span className="text-text-secondary">
        Screen {currentScreenIndex + 1} of {screens.length}
      </span>

      <Button
        variant="ghost"
        onClick={() => setCurrentScreen(currentScreenIndex + 1)}
        disabled={currentScreenIndex === screens.length - 1}
      >
        Next →
      </Button>
    </div>
  );
}
