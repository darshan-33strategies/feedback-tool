'use client';

import { forwardRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', icon, fullWidth, children, disabled, ...props }, ref) => {
    const [hovered, setHovered] = useState(false);

    return (
      <button
        ref={ref}
        disabled={disabled}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={cn(
          'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold/40',
          // Base styles
          'disabled:opacity-50 disabled:cursor-not-allowed',
          // Variants
          {
            // Primary
            'bg-gold text-background hover:bg-gold/90 active:scale-[0.98]': variant === 'primary',
            // Secondary
            'bg-transparent text-text-secondary border border-border hover:text-text-primary hover:border-text-muted': variant === 'secondary',
            // Ghost
            'bg-transparent text-text-muted hover:text-text-primary': variant === 'ghost',
          },
          // Sizes
          {
            'px-3.5 py-2 text-[13px] rounded-md': size === 'sm',
            'px-5 py-2.5 text-sm rounded-lg': size === 'md',
            'px-7 py-3.5 text-[15px] rounded-lg': size === 'lg',
          },
          // Full width
          fullWidth && 'w-full',
          className
        )}
        style={{
          // Add subtle shadow on hover for primary
          boxShadow: variant === 'primary' && hovered && !disabled
            ? '0 4px 12px rgba(212, 168, 75, 0.3)'
            : undefined,
        }}
        {...props}
      >
        {icon && <span className="flex-shrink-0">{icon}</span>}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';
