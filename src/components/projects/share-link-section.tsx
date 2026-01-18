'use client';

import { useState } from 'react';

interface ShareLinkSectionProps {
  projectId: string;
}

export function ShareLinkSection({ projectId }: ShareLinkSectionProps) {
  const [copied, setCopied] = useState(false);

  // Use window.location.origin on client side for accurate URL
  const baseUrl = typeof window !== 'undefined'
    ? window.location.origin
    : process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const shareUrl = `${baseUrl}/test/${projectId}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  }

  return (
    <div className="bg-surface border border-border rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-gold">
            <path
              d="M8 10L12 10M12 10L10 8M12 10L10 12"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M3 8V6C3 4.34315 4.34315 3 6 3H14C15.6569 3 17 4.34315 17 6V14C17 15.6569 15.6569 17 14 17H6C4.34315 17 3 15.6569 3 14V12"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div>
          <h2
            className="text-lg text-text-primary"
            style={{ fontFamily: 'var(--font-instrument-serif)' }}
          >
            Share with Testers
          </h2>
          <p className="text-text-muted text-sm">
            Send this link to collect feedback
          </p>
        </div>
      </div>
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <input
            readOnly
            value={shareUrl}
            className="w-full px-4 py-3 bg-background-subtle border border-border rounded-xl text-text-primary text-sm pr-24"
            style={{ backgroundColor: 'var(--background-subtle)' }}
          />
          <button
            type="button"
            onClick={handleCopy}
            className={`absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              copied
                ? 'bg-green-500/10 text-green-500'
                : 'bg-gold/10 text-gold hover:bg-gold/20'
            }`}
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>
    </div>
  );
}