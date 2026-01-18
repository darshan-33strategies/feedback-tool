import { cn } from '@/lib/utils';

interface KeyboardHintProps {
  shortcut: string;
  className?: string;
}

export function KeyboardHint({ shortcut, className }: KeyboardHintProps) {
  return (
    <kbd
      className={cn(
        'px-1.5 py-0.5 text-xs font-mono bg-surface-elevated border border-border rounded text-text-muted',
        className
      )}
    >
      {shortcut}
    </kbd>
  );
}