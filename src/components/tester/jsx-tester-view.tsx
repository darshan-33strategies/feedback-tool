'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { DeviceFrame } from '@/components/device/device-frame';
import { QuestionView } from '@/components/questions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import type { Question, ProjectSettings } from '@/types';

interface JSXTesterViewProps {
  projectId: string;
  projectName: string;
  settings: ProjectSettings;
  jsxCode: string;
  questions: Question[];
}

type Step = 'email' | 'interact' | 'questions' | 'complete';

export function JSXTesterView({
  projectId,
  projectName,
  settings,
  jsxCode,
  questions,
}: JSXTesterViewProps) {
  const [step, setStep] = useState<Step>(settings.requireEmail ? 'email' : 'interact');
  const [email, setEmail] = useState('');
  const [responseId, setResponseId] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasCreatedResponse = useRef(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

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

  // Create response when entering interact step
  useEffect(() => {
    if (step === 'interact' && !responseId && !hasCreatedResponse.current) {
      hasCreatedResponse.current = true;
      createResponse();
    }
  }, [step, responseId, createResponse]);

  // Generate preview HTML for the JSX component
  const generatePreviewHTML = useCallback(() => {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <script src="https://unpkg.com/react@18/umd/react.development.js" crossorigin></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js" crossorigin></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background-color: #09090b;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      min-height: 100vh;
    }
    #root { min-height: 100vh; }
  </style>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel">
    try {
      ${jsxCode}

      // Try to find and render the component
      const ComponentToRender = typeof App !== 'undefined' ? App :
                                typeof WellnessApp !== 'undefined' ? WellnessApp :
                                typeof Prototype !== 'undefined' ? Prototype : null;

      if (ComponentToRender) {
        const root = ReactDOM.createRoot(document.getElementById('root'));
        root.render(<ComponentToRender />);
      } else {
        document.getElementById('root').innerHTML = '<div style="padding: 24px; text-align: center; color: #71717a;">No App, WellnessApp, or Prototype component found</div>';
      }
    } catch (err) {
      document.getElementById('root').innerHTML = '<div style="padding: 24px; color: #ef4444; background: rgba(239,68,68,0.1); border-radius: 8px; margin: 16px;"><strong>Error:</strong> ' + err.message + '</div>';
    }
  </script>
</body>
</html>`;
  }, [jsxCode]);

  async function handleContinue() {
    // If no responseId, try to create it first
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
      } catch (err) {
        console.error('Failed to create response:', err);
        setError('Failed to start feedback session. Please try again.');
        setLoading(false);
        return;
      }
    }

    if (questions.length > 0) {
      setStep('questions');
    } else {
      await completeResponse();
    }
    setLoading(false);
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
            <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center mx-auto mb-4">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-purple-400">
                <path d="M13 10V3L4 14h7v7l9-11h-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h1
              className="text-2xl text-text-primary mb-2"
              style={{ fontFamily: 'var(--font-instrument-serif)' }}
            >
              {projectName}
            </h1>
            <p className="text-text-muted">
              Enter your email to start testing this interactive prototype
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setStep('interact');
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
              Start Testing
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
                  className="h-full bg-purple-500 rounded-full transition-all"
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
            screens={[]}
            onAnswer={submitAnswer}
            disabled={loading}
          />
        </div>
      </div>
    );
  }

  // Interact step (main view with JSX prototype)
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header
        className="h-[64px] px-6 border-b border-border flex items-center justify-between flex-shrink-0"
        style={{ backgroundColor: 'var(--surface)' }}
      >
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-purple-400">
              <path d="M13 10V3L4 14h7v7l9-11h-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <h1
              className="text-lg text-text-primary"
              style={{ fontFamily: 'var(--font-instrument-serif)' }}
            >
              {projectName}
            </h1>
            <p className="text-xs text-text-muted">Interactive Prototype</p>
          </div>
        </div>
        <Button onClick={handleContinue} disabled={loading}>
          {loading
            ? 'Loading...'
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
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="flex flex-col items-center">
          <DeviceFrame className="max-w-sm w-full">
            <iframe
              ref={iframeRef}
              srcDoc={generatePreviewHTML()}
              className="w-full h-full border-0 bg-background"
              sandbox="allow-scripts"
              title="Interactive Prototype"
            />
          </DeviceFrame>

          <div className="mt-6 text-center">
            <p className="text-text-muted text-sm mb-2">
              Interact with the prototype above
            </p>
            <p className="text-text-secondary text-xs">
              Click, scroll, and explore the interface. When you&apos;re ready, continue to provide feedback.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
