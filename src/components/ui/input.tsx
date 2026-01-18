'use client';

import { forwardRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, ...props }, ref) => {
    const [focused, setFocused] = useState(false);

    return (
      <div className="space-y-2">
        {label && (
          <label className="text-sm text-text-secondary block">{label}</label>
        )}
        <input
          ref={ref}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          className={cn(
            'w-full px-4 py-3 rounded-xl text-text-primary placeholder:text-text-muted transition-all duration-200 outline-none',
            'bg-background-subtle',
            error
              ? 'border-2 border-error'
              : focused
                ? 'border-2 border-gold/40'
                : 'border border-border',
            className
          )}
          style={{
            backgroundColor: 'var(--background-subtle)',
          }}
          {...props}
        />
        {error && <p className="text-sm text-error">{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, ...props }, ref) => {
    const [focused, setFocused] = useState(false);

    return (
      <div className="space-y-2">
        {label && (
          <label className="text-sm text-text-secondary block">{label}</label>
        )}
        <textarea
          ref={ref}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          className={cn(
            'w-full px-4 py-3 rounded-xl text-text-primary placeholder:text-text-muted transition-all duration-200 outline-none resize-y min-h-[120px]',
            'bg-background-subtle',
            error
              ? 'border-2 border-error'
              : focused
                ? 'border-2 border-gold/40'
                : 'border border-border',
            className
          )}
          style={{
            backgroundColor: 'var(--background-subtle)',
          }}
          {...props}
        />
        {error && <p className="text-sm text-error">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';
