'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  selected?: boolean;
  padding?: 'sm' | 'md' | 'lg' | 'none';
}

export function Card({
  className,
  interactive,
  selected,
  padding = 'lg',
  ...props
}: CardProps) {
  const [hovered, setHovered] = useState(false);

  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-5',
    lg: 'p-6',
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        'rounded-2xl border transition-all duration-200',
        paddingClasses[padding],
        // Base styles
        'bg-surface border-border',
        // Interactive styles
        interactive && 'cursor-pointer',
        interactive && hovered && 'bg-surface-elevated border-text-muted/30',
        // Selected styles
        selected && 'border-gold bg-gold/5',
        className
      )}
      style={{
        borderColor: selected
          ? 'var(--gold)'
          : hovered && interactive
            ? 'rgba(255, 255, 255, 0.1)'
            : undefined,
      }}
      {...props}
    />
  );
}
