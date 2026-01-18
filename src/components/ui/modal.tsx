'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
  wide?: boolean;
}

export function Modal({ open, onClose, title, children, className, wide }: ModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        ref={overlayRef}
        onClick={(e) => e.target === overlayRef.current && onClose()}
        className="fixed inset-0 z-[2000] flex items-center justify-center"
        style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)' }}
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Container */}
        <div
          className={cn(
            'relative flex flex-col max-h-[90vh] mx-4 rounded-2xl overflow-hidden',
            'bg-surface border border-border',
            wide ? 'w-full max-w-[800px]' : 'w-full max-w-[480px]',
            className
          )}
          style={{
            boxShadow: '0 25px 80px -20px rgba(0, 0, 0, 0.6)',
          }}
        >
          {/* Header */}
          {title && (
            <div className="flex items-center justify-between px-6 py-5 border-b border-border flex-shrink-0">
              <h2 className="font-h2 text-text-primary m-0" style={{ fontFamily: 'var(--font-instrument-serif)', fontSize: '24px' }}>
                {title}
              </h2>
              <button
                onClick={onClose}
                className="text-text-muted hover:text-text-primary text-2xl leading-none p-2 transition-colors"
              >
                ×
              </button>
            </div>
          )}

          {/* Content */}
          <div className={cn('overflow-auto', title ? 'p-6' : 'p-6')}>
            {children}
          </div>
        </div>
      </div>
    </>
  );
}
