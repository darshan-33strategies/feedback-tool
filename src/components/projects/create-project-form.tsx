'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useToast } from '@/components/ui/toast';
import type { PrototypeMode } from '@/types';

type Step = 'mode' | 'details';

export function CreateProjectForm() {
  const router = useRouter();
  const { addToast } = useToast();
  const [step, setStep] = useState<Step>('mode');
  const [mode, setMode] = useState<PrototypeMode | null>(null);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [requireEmail, setRequireEmail] = useState(false);
  const [allowAnnotations, setAllowAnnotations] = useState(true);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !mode) return;

    setLoading(true);

    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          mode,
          settings: {
            requireEmail,
            allowAnnotations,
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create project');
      }

      const project = await response.json();
      addToast('Project created successfully!', 'success');
      router.push(`/projects/${project.id}/setup`);
    } catch {
      addToast('Failed to create project', 'error');
    } finally {
      setLoading(false);
    }
  }

  // Mode selection step
  if (step === 'mode') {
    return (
      <div className="space-y-8">
        <div className="text-center">
          <p className="text-text-muted">Select the prototype type that best fits your needs</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Simple Mode Card */}
          <button
            type="button"
            onClick={() => {
              setMode('simple');
              setStep('details');
            }}
            className="text-left p-6 rounded-2xl border-2 transition-all bg-surface hover:bg-surface-elevated border-border hover:border-gold/40 group"
          >
            <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center mb-4">
              <span className="text-2xl">🖼️</span>
            </div>
            <h3
              className="text-xl text-text-primary mb-2 group-hover:text-gold transition-colors"
              style={{ fontFamily: 'var(--font-instrument-serif)' }}
            >
              Simple Prototype
            </h3>
            <p className="text-text-muted text-sm mb-5">
              Upload image screens that users click through in sequence. Perfect for static mockups.
            </p>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-2.5 text-text-secondary">
                <span className="w-5 h-5 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center text-xs">✓</span>
                Drag & drop images
              </div>
              <div className="flex items-center gap-2.5 text-text-secondary">
                <span className="w-5 h-5 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center text-xs">✓</span>
                Reorder screens easily
              </div>
              <div className="flex items-center gap-2.5 text-text-secondary">
                <span className="w-5 h-5 rounded-full bg-green-500/10 text-green-500 flex items-center justify-center text-xs">✓</span>
                Quick to set up
              </div>
            </div>
          </button>

          {/* Advanced Mode Card */}
          <button
            type="button"
            onClick={() => {
              setMode('advanced');
              setStep('details');
            }}
            className="text-left p-6 rounded-2xl border-2 transition-all bg-surface hover:bg-surface-elevated border-border hover:border-purple-400/40 group"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center mb-4">
              <span className="text-2xl">⚡</span>
            </div>
            <h3
              className="text-xl text-text-primary mb-2 group-hover:text-purple-400 transition-colors"
              style={{ fontFamily: 'var(--font-instrument-serif)' }}
            >
              Advanced Prototype
            </h3>
            <p className="text-text-muted text-sm mb-5">
              Upload a React/JSX component for a fully interactive prototype with state.
            </p>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-2.5 text-text-secondary">
                <span className="w-5 h-5 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center text-xs">✓</span>
                Full interactivity
              </div>
              <div className="flex items-center gap-2.5 text-text-secondary">
                <span className="w-5 h-5 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center text-xs">✓</span>
                Real React components
              </div>
              <div className="flex items-center gap-2.5 text-text-secondary">
                <span className="w-5 h-5 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center text-xs">✓</span>
                Dynamic state & logic
              </div>
            </div>
          </button>
        </div>

        <div className="flex justify-center pt-2">
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  // Details step
  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Mode Badge */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => setStep('mode')}
          className="text-text-muted hover:text-text-primary text-sm transition-colors"
        >
          ← Change mode
        </button>
        <span
          className={`px-3 py-1.5 rounded-full text-xs font-medium ${
            mode === 'advanced'
              ? 'bg-purple-500/10 text-purple-400'
              : 'bg-gold/10 text-gold'
          }`}
        >
          {mode === 'advanced' ? '⚡ Advanced Mode' : '🖼️ Simple Mode'}
        </span>
      </div>

      <Card padding="lg">
        <h2
          className="text-lg text-text-primary mb-5"
          style={{ fontFamily: 'var(--font-instrument-serif)' }}
        >
          Project Details
        </h2>

        <Input
          label="Project Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g., Mobile App Redesign"
          required
        />
      </Card>

      <Card padding="lg">
        <h2
          className="text-lg text-text-primary mb-5"
          style={{ fontFamily: 'var(--font-instrument-serif)' }}
        >
          Feedback Settings
        </h2>

        <div className="space-y-5">
          <label className="flex items-start gap-4 cursor-pointer group">
            <div className="relative flex items-center justify-center">
              <input
                type="checkbox"
                checked={requireEmail}
                onChange={(e) => setRequireEmail(e.target.checked)}
                className="peer sr-only"
              />
              <div className="w-5 h-5 rounded-md border-2 border-border bg-background peer-checked:bg-gold peer-checked:border-gold transition-all flex items-center justify-center">
                {requireEmail && (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6L5 9L10 3" stroke="var(--background)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
            </div>
            <div>
              <span className="text-text-primary group-hover:text-gold transition-colors">Require email address</span>
              <p className="text-sm text-text-muted mt-0.5">
                Testers must provide their email before giving feedback
              </p>
            </div>
          </label>

          <label className="flex items-start gap-4 cursor-pointer group">
            <div className="relative flex items-center justify-center">
              <input
                type="checkbox"
                checked={allowAnnotations}
                onChange={(e) => setAllowAnnotations(e.target.checked)}
                className="peer sr-only"
              />
              <div className="w-5 h-5 rounded-md border-2 border-border bg-background peer-checked:bg-gold peer-checked:border-gold transition-all flex items-center justify-center">
                {allowAnnotations && (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6L5 9L10 3" stroke="var(--background)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
            </div>
            <div>
              <span className="text-text-primary group-hover:text-gold transition-colors">Allow screen annotations</span>
              <p className="text-sm text-text-muted mt-0.5">
                Let testers click on screens to leave point-specific feedback
              </p>
            </div>
          </label>
        </div>
      </Card>

      <div className="flex justify-end gap-4 pt-2">
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading || !name.trim()}>
          {loading ? 'Creating...' : 'Create Project'}
        </Button>
      </div>
    </form>
  );
}