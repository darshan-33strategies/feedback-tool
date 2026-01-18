'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface MobileDrawerProps {
  children: React.ReactNode;
  trigger: React.ReactNode;
  title?: string;
  side?: 'left' | 'right';
}

export function MobileDrawer({
  children,
  trigger,
  title,
  side = 'left',
}: MobileDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <>
      <div onClick={() => setIsOpen(true)}>{trigger}</div>

      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0 bg-black/50 z-40 transition-opacity lg:hidden',
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        )}
        onClick={() => setIsOpen(false)}
      />

      {/* Drawer */}
      <div
        className={cn(
          'fixed top-0 bottom-0 w-80 max-w-[85vw] bg-surface z-50 transition-transform lg:hidden',
          side === 'left' ? 'left-0' : 'right-0',
          isOpen
            ? 'translate-x-0'
            : side === 'left'
            ? '-translate-x-full'
            : 'translate-x-full'
        )}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          {title && <h2 className="text-lg font-serif text-text-primary">{title}</h2>}
          <button
            onClick={() => setIsOpen(false)}
            className="text-text-muted hover:text-text-primary"
            aria-label="Close drawer"
          >
            x
          </button>
        </div>
        <div className="p-4 overflow-y-auto h-[calc(100%-60px)]">{children}</div>
      </div>
    </>
  );
}
