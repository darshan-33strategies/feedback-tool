'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { QuestionType, Screen, PrototypeMode } from '@/types';

interface QuestionFormProps {
  onSubmit: (data: {
    type: QuestionType;
    text: string;
    required: boolean;
    options?: string[];
    scale?: number;
    screenRef?: number | null;
  }) => void;
  onCancel: () => void;
  screens?: Screen[];
  mode?: PrototypeMode;
  initialData?: {
    type: QuestionType;
    text: string;
    required: boolean;
    options?: string[];
    scale?: number;
    screenRef?: number | null;
  };
}

export function QuestionForm({
  onSubmit,
  onCancel,
  screens = [],
  mode = 'simple',
  initialData,
}: QuestionFormProps) {
  const [type, setType] = useState<QuestionType>(initialData?.type || 'rating');
  const [text, setText] = useState(initialData?.text || '');
  const [required, setRequired] = useState(initialData?.required ?? true);
  const [options, setOptions] = useState<string[]>(initialData?.options || ['', '']);
  const [scale, setScale] = useState(initialData?.scale || 5);
  const [screenRef, setScreenRef] = useState<number | null>(initialData?.screenRef ?? null);

  const showScreenLinking = mode === 'simple' && screens.length > 0;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({
      type,
      text,
      required,
      options: type === 'choice' ? options.filter(o => o.trim()) : undefined,
      scale: type === 'rating' ? scale : undefined,
      screenRef: showScreenLinking ? screenRef : null,
    });
  }

  function addOption() {
    setOptions([...options, '']);
  }

  function updateOption(index: number, value: string) {
    const newOptions = [...options];
    newOptions[index] = value;
    setOptions(newOptions);
  }

  function removeOption(index: number) {
    setOptions(options.filter((_, i) => i !== index));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className={showScreenLinking ? 'grid grid-cols-2 gap-6' : ''}>
        {/* Left column - Question settings */}
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-text-secondary">Question Type</label>
            <div className="flex gap-2">
              {(['rating', 'choice', 'text'] as QuestionType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`px-3 py-2 rounded-md text-sm capitalize ${
                    type === t
                      ? 'bg-gold text-background'
                      : 'bg-surface-elevated text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Question Text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter your question..."
            required
          />

          {type === 'rating' && (
            <div className="space-y-2">
              <label className="text-sm text-text-secondary">Scale (1-{scale})</label>
              <input
                type="range"
                min="3"
                max="10"
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="w-full"
              />
              <span className="text-sm text-text-muted">{scale} points</span>
            </div>
          )}

          {type === 'choice' && (
            <div className="space-y-2">
              <label className="text-sm text-text-secondary">Options</label>
              {options.map((option, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    placeholder={`Option ${index + 1}`}
                  />
                  {options.length > 2 && (
                    <Button type="button" variant="ghost" onClick={() => removeOption(index)}>
                      x
                    </Button>
                  )}
                </div>
              ))}
              <Button type="button" variant="secondary" size="sm" onClick={addOption}>
                + Add Option
              </Button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="required"
              checked={required}
              onChange={(e) => setRequired(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="required" className="text-sm text-text-secondary">
              Required question
            </label>
          </div>
        </div>

        {/* Right column - Screen linking (only for simple mode with screens) */}
        {showScreenLinking && (
          <div className="space-y-4">
            <div>
              <label className="text-sm text-text-secondary block mb-2">
                Link to Screen <span className="text-text-muted">(optional)</span>
              </label>
              <p className="text-xs text-text-muted mb-3">
                Testers will see this screen alongside the question when answering.
              </p>

              {/* Screen selector */}
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setScreenRef(null)}
                  className={`w-full p-3 rounded-lg text-left text-sm transition-colors ${
                    screenRef === null
                      ? 'bg-gold/10 border border-gold text-gold'
                      : 'bg-surface-elevated border border-border text-text-secondary hover:text-text-primary'
                  }`}
                >
                  No screen (general question)
                </button>

                {screens.map((screen, index) => (
                  <button
                    key={screen.id}
                    type="button"
                    onClick={() => setScreenRef(index)}
                    className={`w-full p-3 rounded-lg text-left transition-colors flex items-center gap-3 ${
                      screenRef === index
                        ? 'bg-gold/10 border border-gold'
                        : 'bg-surface-elevated border border-border hover:border-text-muted'
                    }`}
                  >
                    <div className="w-10 h-16 rounded bg-background overflow-hidden flex-shrink-0">
                      <img
                        src={screen.imageUrl}
                        alt={screen.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className={`text-sm ${screenRef === index ? 'text-gold' : 'text-text-secondary'}`}>
                      {screen.name}
                    </span>
                  </button>
                ))}
              </div>

              {/* Preview of selected screen */}
              {screenRef !== null && screens[screenRef] && (
                <div className="mt-4 p-3 bg-surface rounded-lg border border-border">
                  <p className="text-xs text-text-muted mb-2">Preview:</p>
                  <div className="w-24 h-40 mx-auto rounded-lg overflow-hidden border border-border">
                    <img
                      src={screens[screenRef].imageUrl}
                      alt={screens[screenRef].name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs text-text-secondary text-center mt-2">
                    {screens[screenRef].name}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Note for advanced mode */}
        {mode === 'advanced' && (
          <div className="p-4 bg-surface-elevated rounded-lg border border-border">
            <p className="text-sm text-text-muted">
              Screen linking is only available for Simple (image) prototypes.
              In Advanced mode, testers interact with your component directly.
            </p>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-border">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={!text.trim()}>
          {initialData ? 'Update' : 'Add'} Question
        </Button>
      </div>
    </form>
  );
}