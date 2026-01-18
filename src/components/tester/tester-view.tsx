'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  AnnotationCanvas,
  AnnotationToolbar,
  ScreenNavigation,
  AnnotationList,
  MobileAnnotationBar,
} from '@/components/annotation';
import { DeviceFrame } from '@/components/device/device-frame';
import { QuestionView } from '@/components/questions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useAnnotationStore } from '@/stores/annotation-store';
import { useKeyboardShortcuts } from '@/hooks';
import type { Screen, Question, ProjectSettings } from '@/types';

interface TesterViewProps {
  projectId: string;
  projectName: string;
  settings: ProjectSettings;
  screens: Screen[];
  questions: Question[];
}

type Step = 'email' | 'annotate' | 'questions' | 'complete';

export function TesterView({
  projectId,
  projectName,
  settings,
  screens,
  questions,
}: TesterViewProps) {
  const [step, setStep] = useState<Step>(settings.requireEmail ? 'email' : 'annotate');
  const [email, setEmail] = useState('');
  const [responseId, setResponseId] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasCreatedResponse = useRef(false);

  const { annotations, currentScreenIndex, reset } = useAnnotationStore();

  useKeyboardShortcuts({
    enabled: step === 'annotate',
    totalScreens: screens.length,
  });

  // Reset store on mount
  useEffect(() => {
    reset();
  }, [reset]);

  const createResponse = useCallback(async () => {
    try {
      setError(null);
      const response = await fetch(`/api/projects/${projectId}/responses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email || undefined }),
      });

      if (response.ok) {
        const data = await response.json();
        setResponseId(data.id);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to start feedback session');
      }
    } catch (err) {
      console.error('Failed to create response:', err);
      setError('Failed to start feedback session. Please try again.');
    }
  }, [projectId, email]);

  // Create response when entering annotate step
  useEffect(() => {
    if (step === 'annotate' && !responseId && !hasCreatedResponse.current) {
      hasCreatedResponse.current = true;
      createResponse();
    }
  }, [step, responseId, createResponse]);

  async function submitAnnotations() {
    // If responseId is null, try to create it first
    if (!responseId) {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`/api/projects/${projectId}/responses`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email || undefined }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to create session');
        }

        const data = await response.json();
        setResponseId(data.id);

        // Continue with the new responseId
        await submitAnnotationsWithId(data.id);
      } catch (err) {
        console.error('Failed to create response:', err);
        setError('Failed to start feedback session. Please try again.');
        setLoading(false);
      }
      return;
    }

    await submitAnnotationsWithId(responseId);
  }

  async function submitAnnotationsWithId(id: string) {
    setLoading(true);
    setError(null);

    try {
      // Submit all annotations
      for (const annotation of annotations) {
        const response = await fetch(`/api/responses/${id}/annotations`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: annotation.type,
            screen_index: annotation.screenIndex,
            x: annotation.x,
            y: annotation.y,
            text: annotation.text,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Failed to submit annotation');
        }
      }

      if (questions.length > 0) {
        setStep('questions');
      } else {
        await completeResponse(id);
      }
    } catch (err) {
      console.error('Failed to submit annotations:', err);
      setError('Failed to submit feedback. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function submitAnswer(value: string) {
    if (!responseId) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/responses/${responseId}/answers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question_id: questions[currentQuestionIndex].id,
          value,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit answer');
      }

      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex((prev) => prev + 1);
      } else {
        await completeResponse();
      }
    } catch (err) {
      console.error('Failed to submit answer:', err);
      setError('Failed to submit answer. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function completeResponse(overrideId?: string) {
    const id = overrideId || responseId;
    if (!id) return;

    try {
      const response = await fetch(`/api/responses/${id}`, {
        method: 'PATCH',
      });

      if (!response.ok) {
        throw new Error('Failed to complete response');
      }

      setStep('complete');
    } catch (err) {
      console.error('Failed to complete response:', err);
      setError('Failed to complete feedback. Your feedback has been saved.');
      setStep('complete');
    }
  }

  // Email step
  if (step === 'email') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full" padding="lg">
          <div className="text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gold/10 flex items-center justify-center mx-auto mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-gold">
                <path d="M3 8L10.89 13.26C11.2187 13.4793 11.6049 13.5963 12 13.5963C12.3951 13.5963 12.7813 13.4793 13.11 13.26L21 8M5 19H19C20.1046 19 21 18.1046 21 17V7C21 5.89543 20.1046 5 19 5H5C3.89543 5 3 5.89543 3 7V17C3 18.1046 3.89543 19 5 19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h1
              className="text-2xl text-text-primary mb-2"
              style={{ fontFamily: 'var(--font-instrument-serif)' }}
            >
              {projectName}
            </h1>
            <p className="text-text-muted">
              Enter your email to start providing feedback
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStep('annotate');
            }}
          >
            <Input
              type="email"
              label="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
            <Button type="submit" fullWidth className="mt-6">
              Start Feedback
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  // Complete step
  if (step === 'complete') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center" padding="lg">
          <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-5">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" className="text-green-500">
              <path d="M8 16L14 22L24 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1
            className="text-2xl text-text-primary mb-2"
            style={{ fontFamily: 'var(--font-instrument-serif)' }}
          >
            Thank You!
          </h1>
          <p className="text-text-muted">
            Your feedback has been submitted successfully.
          </p>
        </Card>
      </div>
    );
  }

  // Questions step
  if (step === 'questions') {
    return (
      <div className="min-h-screen p-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1
              className="text-2xl text-text-primary mb-1"
              style={{ fontFamily: 'var(--font-instrument-serif)' }}
            >
              {projectName}
            </h1>
            <div className="flex items-center gap-3">
              <p className="text-text-muted text-sm">
                Question {currentQuestionIndex + 1} of {questions.length}
              </p>
              <div className="flex-1 h-1.5 bg-surface-elevated rounded-full overflow-hidden">
                <div
                  className="h-full bg-gold rounded-full transition-all"
                  style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>
          </div>
          {error && (
            <div className="mb-6 p-4 bg-error/10 border border-error/30 rounded-xl text-error text-sm flex items-center gap-3">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="flex-shrink-0">
                <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M10 6V10M10 14H10.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
              {error}
            </div>
          )}
          <QuestionView
            question={questions[currentQuestionIndex]}
            screens={screens}
            onAnswer={submitAnswer}
            disabled={loading}
          />
        </div>
      </div>
    );
  }

  // Annotate step (main view)
  const currentScreen = screens[currentScreenIndex];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header
        className="h-[64px] px-6 border-b border-border flex items-center justify-between flex-shrink-0"
        style={{ backgroundColor: 'var(--surface)' }}
      >
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-lg bg-gold/10 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-gold">
              <rect x="3" y="5" width="10" height="1.5" rx="0.75" fill="currentColor" />
              <rect x="3" y="8" width="7" height="1.5" rx="0.75" fill="currentColor" />
            </svg>
          </div>
          <h1
            className="text-lg text-text-primary"
            style={{ fontFamily: 'var(--font-instrument-serif)' }}
          >
            {projectName}
          </h1>
        </div>
        <Button onClick={submitAnnotations} disabled={loading}>
          {loading
            ? 'Submitting...'
            : questions.length > 0
              ? 'Continue to Questions'
              : 'Submit Feedback'}
        </Button>
      </header>

      {/* Error banner */}
      {error && (
        <div className="max-w-7xl mx-auto px-6 mt-4 w-full">
          <div className="p-4 bg-error/10 border border-error/30 rounded-xl text-error text-sm flex items-center gap-3">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="flex-shrink-0">
              <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M10 6V10M10 14H10.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            {error}
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 max-w-7xl mx-auto p-6 w-full">
        <div className="flex gap-8">
          {/* Sidebar - Toolbar (desktop only) */}
          {settings.allowAnnotations && (
            <div className="hidden lg:block w-52 flex-shrink-0">
              <div className="sticky top-6">
                <AnnotationToolbar />
                <div className="mt-6 p-4 bg-surface rounded-xl border border-border">
                  <p className="text-xs font-medium text-text-secondary mb-3">Keyboard Shortcuts</p>
                  <div className="space-y-2 text-xs text-text-muted">
                    <div className="flex items-center justify-between">
                      <span>Comment</span>
                      <kbd className="px-2 py-0.5 bg-surface-elevated rounded text-text-secondary">C</kbd>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Suggestion</span>
                      <kbd className="px-2 py-0.5 bg-surface-elevated rounded text-text-secondary">S</kbd>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Issue</span>
                      <kbd className="px-2 py-0.5 bg-surface-elevated rounded text-text-secondary">I</kbd>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Love it</span>
                      <kbd className="px-2 py-0.5 bg-surface-elevated rounded text-text-secondary">L</kbd>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Center - Device with screen */}
          <div className="flex-1 flex flex-col items-center">
            <DeviceFrame className="max-w-sm w-full">
              <AnnotationCanvas
                screenUrl={currentScreen.imageUrl}
                screenName={currentScreen.name}
              />
            </DeviceFrame>
            <ScreenNavigation screens={screens} />
          </div>

          {/* Right sidebar - Annotation list (desktop only) */}
          <div className="hidden lg:block w-72 flex-shrink-0">
            <div className="sticky top-6">
              <Card padding="md">
                <div className="flex items-center justify-between mb-4">
                  <h3
                    className="text-sm text-text-primary"
                    style={{ fontFamily: 'var(--font-instrument-serif)' }}
                  >
                    Your Feedback
                  </h3>
                  <span className="text-xs text-text-muted bg-surface-elevated px-2 py-1 rounded-full">
                    {annotations.length} {annotations.length === 1 ? 'note' : 'notes'}
                  </span>
                </div>
                <AnnotationList />
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile annotation bar */}
      {settings.allowAnnotations && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0">
          <MobileAnnotationBar />
        </div>
      )}
    </div>
  );
}