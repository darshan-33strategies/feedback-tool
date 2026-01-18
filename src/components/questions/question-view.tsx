'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Question, Screen } from '@/types';

interface QuestionViewProps {
  question: Question;
  screens: Screen[];
  onAnswer: (value: string) => void;
  disabled?: boolean;
}

export function QuestionView({ question, screens, onAnswer, disabled }: QuestionViewProps) {
  const [value, setValue] = useState('');
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [rating, setRating] = useState(0);

  const referencedScreen = question.screenRef !== undefined && question.screenRef !== null
    ? screens[question.screenRef]
    : undefined;

  function handleSubmit() {
    if (question.type === 'rating') {
      onAnswer(String(rating));
    } else if (question.type === 'choice') {
      onAnswer(selectedOptions.join(','));
    } else {
      onAnswer(value);
    }
  }

  return (
    <Card className="space-y-6" padding="lg">
      {referencedScreen && (
        <div className="rounded-xl overflow-hidden bg-surface-elevated border border-border">
          <div className="p-4">
            <img
              src={referencedScreen.imageUrl}
              alt={referencedScreen.name}
              className="w-full h-auto max-h-64 object-contain rounded-lg"
            />
          </div>
          <div className="px-4 pb-3 flex items-center justify-center gap-2">
            <span className="w-2 h-2 rounded-full bg-gold/50" />
            <p className="text-xs text-text-muted">
              {referencedScreen.name}
            </p>
          </div>
        </div>
      )}

      <div>
        <p
          className="text-xl text-text-primary mb-6"
          style={{ fontFamily: 'var(--font-instrument-serif)' }}
        >
          {question.text}
          {question.required && <span className="text-error ml-1">*</span>}
        </p>

        {question.type === 'rating' && (
          <div className="flex gap-3 justify-center">
            {Array.from({ length: question.scale || 5 }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setRating(n)}
                disabled={disabled}
                className={`w-12 h-12 rounded-xl text-base font-medium transition-all ${
                  rating === n
                    ? 'bg-gold text-background shadow-lg shadow-gold/20'
                    : 'bg-surface-elevated text-text-secondary hover:bg-surface hover:text-text-primary border border-border'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        )}

        {question.type === 'choice' && question.options && (
          <div className="space-y-3">
            {question.options.map((option) => (
              <button
                key={option}
                onClick={() => {
                  setSelectedOptions(prev =>
                    prev.includes(option)
                      ? prev.filter(o => o !== option)
                      : [...prev, option]
                  );
                }}
                disabled={disabled}
                className={`w-full p-4 rounded-xl text-left transition-all flex items-center gap-3 ${
                  selectedOptions.includes(option)
                    ? 'bg-gold/10 border-2 border-gold text-text-primary'
                    : 'bg-surface-elevated text-text-secondary hover:text-text-primary border-2 border-transparent hover:border-border'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    selectedOptions.includes(option)
                      ? 'border-gold bg-gold'
                      : 'border-border'
                  }`}
                >
                  {selectedOptions.includes(option) && (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6L5 9L10 3" stroke="var(--background)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                {option}
              </button>
            ))}
          </div>
        )}

        {question.type === 'text' && (
          <textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            disabled={disabled}
            placeholder="Type your answer..."
            className="w-full p-4 bg-background-subtle border border-border rounded-xl text-text-primary placeholder:text-text-muted resize-none focus:border-gold/40 focus:outline-none transition-colors"
            style={{ backgroundColor: 'var(--background-subtle)' }}
            rows={4}
          />
        )}
      </div>

      <div className="flex justify-end pt-2">
        <Button
          onClick={handleSubmit}
          disabled={disabled || (question.required && !value && !rating && selectedOptions.length === 0)}
        >
          Submit Answer
        </Button>
      </div>
    </Card>
  );
}