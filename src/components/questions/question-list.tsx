'use client';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { Question, Screen } from '@/types';

interface QuestionListProps {
  questions: Question[];
  screens?: Screen[];
  onEdit: (question: Question) => void;
  onDelete: (id: string) => void;
  onReorder?: (fromIndex: number, toIndex: number) => void;
}

export function QuestionList({ questions, screens = [], onEdit, onDelete }: QuestionListProps) {
  if (questions.length === 0) {
    return (
      <div className="text-center py-8 text-text-muted">
        No questions yet. Add your first question to get started.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {questions.map((question) => {
        const linkedScreen = question.screenRef !== undefined && question.screenRef !== null
          ? screens[question.screenRef]
          : null;

        return (
          <Card key={question.id} className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-xs px-2 py-0.5 bg-gold/20 text-gold rounded capitalize">
                  {question.type}
                </span>
                {question.required && (
                  <span className="text-xs text-text-muted">Required</span>
                )}
                {linkedScreen && (
                  <span className="text-xs px-2 py-0.5 bg-blue-500/10 text-blue-400 rounded flex items-center gap-1">
                    <span>🖼️</span> {linkedScreen.name}
                  </span>
                )}
              </div>
              <p className="text-text-primary">{question.text}</p>
              {question.type === 'rating' && (
                <p className="text-sm text-text-muted mt-1">Scale: 1-{question.scale}</p>
              )}
              {question.type === 'choice' && question.options && (
                <p className="text-sm text-text-muted mt-1">
                  Options: {question.options.join(', ')}
                </p>
              )}
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <Button variant="ghost" size="sm" onClick={() => onEdit(question)}>
                Edit
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onDelete(question.id)}>
                Delete
              </Button>
            </div>
          </Card>
        );
      })}
    </div>
  );
}