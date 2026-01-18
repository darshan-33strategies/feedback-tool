'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { QuestionForm, QuestionList } from '@/components/questions';
import { useToast } from '@/components/ui/toast';
import type { Question, QuestionType, PrototypeMode, Screen } from '@/types';

interface DBScreen {
  id: string;
  name: string;
  image_url: string;
  order_index: number;
}

interface QuestionBuilderProps {
  projectId: string;
  questions: Question[];
  screens?: DBScreen[];
  mode?: PrototypeMode;
}

export function QuestionBuilder({
  projectId,
  questions: initialQuestions,
  screens = [],
  mode = 'simple',
}: QuestionBuilderProps) {
  // Sort questions by orderIndex
  const sortedInitialQuestions = [...initialQuestions].sort((a, b) =>
    (a.orderIndex || 0) - (b.orderIndex || 0)
  );
  const [questions, setQuestions] = useState<Question[]>(sortedInitialQuestions);
  const [showForm, setShowForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const { addToast } = useToast();

  // Convert DB screens to the format expected by components
  const sortedScreens: Screen[] = [...screens]
    .sort((a, b) => a.order_index - b.order_index)
    .map(s => ({
      id: s.id,
      projectId,
      name: s.name,
      imageUrl: s.image_url,
      orderIndex: s.order_index,
      createdAt: new Date(),
    }));

  async function handleAddQuestion(data: {
    type: QuestionType;
    text: string;
    required: boolean;
    options?: string[];
    scale?: number;
    screenRef?: number | null;
  }) {
    try {
      const response = await fetch(`/api/projects/${projectId}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: data.type,
          text: data.text,
          required: data.required,
          options: data.options,
          scale: data.scale,
          screen_ref: data.screenRef,
          order_index: questions.length,
        }),
      });

      if (!response.ok) throw new Error('Failed to add question');

      const newQuestion = await response.json();
      // Transform to camelCase for local state
      const transformedQuestion = {
        ...newQuestion,
        screenRef: newQuestion.screen_ref,
        orderIndex: newQuestion.order_index,
        projectId: newQuestion.project_id,
        createdAt: newQuestion.created_at,
      };
      setQuestions(prev => [...prev, transformedQuestion]);
      setShowForm(false);
      addToast('Question added', 'success');
    } catch {
      addToast('Failed to add question', 'error');
    }
  }

  async function handleUpdateQuestion(data: {
    type: QuestionType;
    text: string;
    required: boolean;
    options?: string[];
    scale?: number;
    screenRef?: number | null;
  }) {
    if (!editingQuestion) return;

    try {
      const response = await fetch(`/api/projects/${projectId}/questions/${editingQuestion.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: data.type,
          text: data.text,
          required: data.required,
          options: data.options,
          scale: data.scale,
          screen_ref: data.screenRef,
        }),
      });

      if (!response.ok) throw new Error('Failed to update question');

      const updatedQuestion = await response.json();
      // Transform to camelCase for local state
      const transformedQuestion = {
        ...updatedQuestion,
        screenRef: updatedQuestion.screen_ref,
        orderIndex: updatedQuestion.order_index,
        projectId: updatedQuestion.project_id,
        createdAt: updatedQuestion.created_at,
      };
      setQuestions(prev => prev.map(q => q.id === editingQuestion.id ? transformedQuestion : q));
      setEditingQuestion(null);
      addToast('Question updated', 'success');
    } catch {
      addToast('Failed to update question', 'error');
    }
  }

  async function handleDeleteQuestion(id: string) {
    try {
      const response = await fetch(`/api/projects/${projectId}/questions/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete');

      setQuestions(prev => prev.filter(q => q.id !== id));
      addToast('Question deleted', 'info');
    } catch {
      addToast('Failed to delete question', 'error');
    }
  }

  const isSimpleMode = mode === 'simple';

  return (
    <div className="bg-surface border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-purple-400">
              <path d="M10 3C5.58172 3 2 6.58172 2 11C2 15.4183 5.58172 19 10 19C14.4183 19 18 15.4183 18 11C18 6.58172 14.4183 3 10 3Z" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M10 7V11L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              <circle cx="10" cy="1" r="1" fill="currentColor"/>
            </svg>
          </div>
          <div>
            <h2
              className="text-lg text-text-primary"
              style={{ fontFamily: 'var(--font-instrument-serif)' }}
            >
              Questions
            </h2>
            <p className="text-text-muted text-sm">
              {isSimpleMode && screens.length > 0
                ? 'Link questions to specific screens'
                : 'Questions for testers after reviewing'
              }
            </p>
          </div>
        </div>
        <Button onClick={() => setShowForm(true)} icon="＋">
          Add Question
        </Button>
      </div>

      {/* Screen overview for simple mode */}
      {isSimpleMode && screens.length > 0 && (
        <div className="mb-6 p-5 bg-surface-elevated rounded-xl border border-border">
          <h3 className="text-xs font-medium text-text-muted uppercase tracking-wider mb-4">Available Screens</h3>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
            {sortedScreens.map((screen, index) => {
              const linkedCount = questions.filter(q => q.screenRef === index).length;
              return (
                <div key={screen.id} className="flex-shrink-0 text-center group">
                  <div className="w-20 h-36 bg-background rounded-xl overflow-hidden border border-border mb-2 transition-all group-hover:border-gold/30">
                    <img
                      src={screen.imageUrl}
                      alt={screen.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs text-text-secondary truncate w-20 mb-1">{screen.name}</p>
                  <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full ${
                    linkedCount > 0
                      ? 'bg-gold/10 text-gold'
                      : 'bg-surface text-text-muted'
                  }`}>
                    {linkedCount > 0 && (
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M3 5L4.5 6.5L7 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                    {linkedCount} linked
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {questions.length === 0 ? (
        <div className="text-center py-10 border-2 border-dashed border-border rounded-xl">
          <div className="w-12 h-12 rounded-full bg-surface-elevated flex items-center justify-center mx-auto mb-4">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-text-muted">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M12 8V12M12 16H12.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <p className="text-text-muted mb-1">No questions yet</p>
          <p className="text-text-secondary text-sm">Add questions to gather feedback from testers</p>
        </div>
      ) : (
        <QuestionList
          questions={questions}
          screens={sortedScreens}
          onEdit={(q) => setEditingQuestion(q)}
          onDelete={handleDeleteQuestion}
        />
      )}

      <Modal
        open={showForm || !!editingQuestion}
        onClose={() => {
          setShowForm(false);
          setEditingQuestion(null);
        }}
        title={editingQuestion ? 'Edit Question' : 'Add Question'}
        wide={isSimpleMode && screens.length > 0}
      >
        <QuestionForm
          onSubmit={editingQuestion ? handleUpdateQuestion : handleAddQuestion}
          onCancel={() => {
            setShowForm(false);
            setEditingQuestion(null);
          }}
          screens={sortedScreens}
          mode={mode}
          initialData={editingQuestion ? {
            type: editingQuestion.type,
            text: editingQuestion.text,
            required: editingQuestion.required,
            options: editingQuestion.options,
            scale: editingQuestion.scale,
            screenRef: editingQuestion.screenRef,
          } : undefined}
        />
      </Modal>
    </div>
  );
}