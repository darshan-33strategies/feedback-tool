'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ANNOTATION_TOOLS } from '@/types';
import type { Response, Annotation, Answer, Question, Screen, AnnotationType } from '@/types';
import { format } from 'date-fns';

interface ResponseWithRelations extends Response {
  annotations: Annotation[];
  answers: (Answer & { questions: Question })[];
}

interface ResponseDashboardProps {
  responses: ResponseWithRelations[];
  questions: Question[];
  screens: Screen[];
  onExport?: () => void;
}

type ViewTab = 'overview' | 'screens' | 'responses';

// Stat component matching the prototype
function Stat({ value, label, icon }: { value: string | number; label: string; icon?: string }) {
  return (
    <div className="text-center">
      <div className="flex items-center justify-center gap-2">
        {icon && <span className="text-2xl">{icon}</span>}
        <span
          className="text-4xl font-serif text-gold leading-none"
          style={{ fontFamily: '"Instrument Serif", Georgia, serif' }}
        >
          {value}
        </span>
      </div>
      <div className="text-sm text-text-muted mt-1">{label}</div>
    </div>
  );
}

// Section label matching the prototype
function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-medium text-text-muted uppercase tracking-wider mb-4">
      {children}
    </h3>
  );
}

// Badge component matching the prototype
function Badge({ children, variant = 'default' }: { children: React.ReactNode; variant?: 'default' | 'active' | 'blue' | 'green' | 'gold' }) {
  const variants = {
    default: 'bg-surface-elevated text-text-muted',
    active: 'bg-gold/10 text-gold',
    blue: 'bg-blue-500/10 text-blue-400',
    green: 'bg-green-500/10 text-green-400',
    gold: 'bg-gold/10 text-gold',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
}

export function ResponseDashboard({
  responses,
  questions,
  screens,
  onExport,
}: ResponseDashboardProps) {
  const [selectedResponse, setSelectedResponse] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ViewTab>('overview');
  const [selectedScreenIndex, setSelectedScreenIndex] = useState<number | null>(null);

  // Calculate summary stats
  const totalResponses = responses.length;
  const totalAnnotations = responses.reduce((sum, r) => sum + r.annotations.length, 0);
  const completedResponses = responses.filter(r => r.completedAt).length;
  const completionRate = totalResponses > 0 ? Math.round((completedResponses / totalResponses) * 100) : 0;

  // Calculate average rating from all rating-type answers
  const allRatingAnswers = responses.flatMap(r =>
    r.answers.filter(a => {
      const question = a.questions || questions.find(q => q.id === a.questionId);
      return question?.type === 'rating';
    })
  );

  const ratingValues = allRatingAnswers
    .map(a => parseFloat(a.value))
    .filter(v => !isNaN(v));

  const averageRating = ratingValues.length > 0
    ? (ratingValues.reduce((sum, v) => sum + v, 0) / ratingValues.length).toFixed(1)
    : '—';

  // Calculate annotation type breakdown
  const annotationsByType = responses.reduce((acc, r) => {
    r.annotations.forEach(a => {
      acc[a.type] = (acc[a.type] || 0) + 1;
    });
    return acc;
  }, {} as Record<string, number>);

  // Get all annotations grouped by screen
  const annotationsByScreen = responses.reduce((acc, r) => {
    r.annotations.forEach(a => {
      if (!acc[a.screenIndex]) {
        acc[a.screenIndex] = [];
      }
      acc[a.screenIndex].push({ ...a, email: r.email });
    });
    return acc;
  }, {} as Record<number, (Annotation & { email?: string })[]>);

  // Get questions linked to each screen
  const questionsByScreen = questions.reduce((acc, q) => {
    const screenIdx = q.screenRef ?? -1;
    if (!acc[screenIdx]) {
      acc[screenIdx] = [];
    }
    acc[screenIdx].push(q);
    return acc;
  }, {} as Record<number, Question[]>);

  const selected = responses.find(r => r.id === selectedResponse);

  // Get response rating
  const getResponseRating = (response: ResponseWithRelations) => {
    const ratingAnswer = response.answers.find(a => {
      const question = a.questions || questions.find(q => q.id === a.questionId);
      return question?.type === 'rating';
    });
    return ratingAnswer ? parseFloat(ratingAnswer.value) : null;
  };

  const tabs: { key: ViewTab; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'screens', label: 'Screens' },
    { key: 'responses', label: 'Responses' },
  ];

  return (
    <div className="space-y-0">
      {/* Stats Bar - Matching prototype design */}
      <div
        className="flex items-center justify-between gap-8 py-6 px-8 border-b border-border mb-6"
        style={{ backgroundColor: 'rgba(17, 17, 19, 0.5)' }}
      >
        <div className="flex gap-12">
          <Stat value={totalResponses} label="Responses" />
          <Stat value={averageRating} label="Avg. Rating" icon="★" />
          <Stat value={`${completionRate}%`} label="Completion" />
        </div>
        {onExport && (
          <Button variant="secondary" onClick={onExport} size="sm">
            Export
          </Button>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="px-8">
        <div className="flex gap-1 border-b border-border">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-5 py-3 text-sm font-medium transition-all relative ${
                activeTab === tab.key
                  ? 'text-gold'
                  : 'text-text-muted hover:text-text-secondary'
              }`}
            >
              {tab.label}
              {activeTab === tab.key && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="p-8">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Feedback by Type */}
            <div
              className="p-6 rounded-2xl border border-border"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <SectionLabel>Feedback by Type</SectionLabel>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(ANNOTATION_TOOLS).map(([type, config]) => (
                  <div
                    key={type}
                    className="flex items-center gap-3 p-4 rounded-xl"
                    style={{ backgroundColor: `${config.color}10`, border: `1px solid ${config.color}30` }}
                  >
                    <span className="text-2xl">{config.icon}</span>
                    <div>
                      <div className="text-2xl font-serif text-text-primary" style={{ color: config.color }}>
                        {annotationsByType[type] || 0}
                      </div>
                      <div className="text-xs text-text-muted">{config.label}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Screens Overview */}
            {screens.length > 0 && (
              <div>
                <SectionLabel>Screens Overview</SectionLabel>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {screens.map((screen, index) => {
                    const screenAnnotations = annotationsByScreen[index] || [];
                    const linkedQuestions = questionsByScreen[index] || [];
                    const hasFeedback = screenAnnotations.length > 0;

                    const typeCounts = screenAnnotations.reduce((acc, a) => {
                      acc[a.type] = (acc[a.type] || 0) + 1;
                      return acc;
                    }, {} as Record<string, number>);

                    return (
                      <div
                        key={screen.id}
                        className="group cursor-pointer"
                        onClick={() => {
                          setSelectedScreenIndex(index);
                          setActiveTab('screens');
                        }}
                      >
                        {/* Device Frame */}
                        <div className={`
                          relative mx-auto transition-all duration-300 ease-out
                          group-hover:scale-[1.02] group-hover:-translate-y-1
                        `}
                        style={{
                          filter: hasFeedback
                            ? 'drop-shadow(0 20px 40px rgba(212, 175, 75, 0.15))'
                            : 'drop-shadow(0 10px 30px rgba(0, 0, 0, 0.3))'
                        }}
                        >
                          <div className={`
                            relative rounded-[28px] overflow-hidden border-2
                            transition-colors duration-300
                            ${hasFeedback
                              ? 'border-gold/40 group-hover:border-gold'
                              : 'border-border group-hover:border-text-muted/50'}
                          `}
                          style={{ backgroundColor: 'var(--surface)' }}
                          >
                            {/* Notch */}
                            <div
                              className="absolute top-2 left-1/2 transform -translate-x-1/2 w-16 h-5 rounded-full z-10"
                              style={{ backgroundColor: 'var(--background)' }}
                            />

                            {/* Screen */}
                            <div className="pt-7 pb-4 px-1">
                              <div className="aspect-[9/16] rounded-lg overflow-hidden relative" style={{ backgroundColor: 'var(--background)' }}>
                                <img
                                  src={screen.imageUrl}
                                  alt={screen.name}
                                  className="w-full h-full object-cover"
                                />

                                {/* Annotation pins */}
                                {screenAnnotations.slice(0, 6).map((annotation, idx) => {
                                  const tool = ANNOTATION_TOOLS[annotation.type];
                                  return (
                                    <div
                                      key={idx}
                                      className="absolute transform -translate-x-1/2 -translate-y-1/2"
                                      style={{
                                        left: `${annotation.x}%`,
                                        top: `${annotation.y}%`,
                                      }}
                                    >
                                      <div
                                        className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] shadow-lg"
                                        style={{
                                          backgroundColor: tool.color,
                                          boxShadow: `0 2px 8px ${tool.color}50`
                                        }}
                                      >
                                        {tool.icon}
                                      </div>
                                    </div>
                                  );
                                })}

                                {/* Hover overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-6">
                                  <span className="text-white text-xs font-medium px-4 py-1.5 bg-white/20 rounded-full backdrop-blur-sm">
                                    View Details →
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Home indicator */}
                            <div
                              className="absolute bottom-1.5 left-1/2 transform -translate-x-1/2 w-12 h-1 rounded-full"
                              style={{ backgroundColor: 'var(--text-muted)', opacity: 0.3 }}
                            />
                          </div>

                          {/* Feedback count badge */}
                          {hasFeedback && (
                            <div
                              className="absolute -top-2 -right-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shadow-lg z-20"
                              style={{
                                backgroundColor: 'var(--gold)',
                                color: 'var(--background)',
                                boxShadow: '0 4px 12px rgba(212, 175, 75, 0.4)'
                              }}
                            >
                              {screenAnnotations.length}
                            </div>
                          )}
                        </div>

                        {/* Screen info */}
                        <div className="mt-4 text-center">
                          <p className="text-sm text-text-primary font-medium truncate group-hover:text-gold transition-colors">
                            {screen.name}
                          </p>

                          {hasFeedback ? (
                            <div className="flex items-center justify-center gap-1.5 mt-2 flex-wrap">
                              {Object.entries(typeCounts).map(([type, count]) => {
                                const tool = ANNOTATION_TOOLS[type as AnnotationType];
                                return (
                                  <span
                                    key={type}
                                    className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full"
                                    style={{ backgroundColor: `${tool.color}15`, color: tool.color }}
                                  >
                                    {tool.icon} {count}
                                  </span>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="text-xs text-text-muted mt-2">No feedback yet</p>
                          )}

                          {linkedQuestions.length > 0 && (
                            <p className="text-xs text-gold/70 mt-1.5">
                              {linkedQuestions.length} linked question{linkedQuestions.length > 1 ? 's' : ''}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Screens Tab */}
        {activeTab === 'screens' && (
          <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
            {/* Screen List */}
            <div>
              <SectionLabel>Screens</SectionLabel>
              <div className="space-y-2">
                {screens.length === 0 ? (
                  <p className="text-text-muted text-sm">No screens uploaded.</p>
                ) : (
                  screens.map((screen, index) => {
                    const screenAnnotations = annotationsByScreen[index] || [];
                    const isSelected = selectedScreenIndex === index;
                    return (
                      <div
                        key={screen.id}
                        onClick={() => setSelectedScreenIndex(index)}
                        className={`
                          p-4 rounded-xl cursor-pointer transition-all duration-200
                          ${isSelected
                            ? 'bg-gold/10 border border-gold'
                            : 'bg-surface border border-border hover:border-text-muted/50'}
                        `}
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-background">
                            <img
                              src={screen.imageUrl}
                              alt={screen.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium truncate ${isSelected ? 'text-gold' : 'text-text-primary'}`}>
                              {screen.name}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant={screenAnnotations.length > 0 ? 'blue' : 'default'}>
                                {screenAnnotations.length} notes
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Screen Detail */}
            <div>
              <SectionLabel>Annotations</SectionLabel>
              <div
                className="rounded-xl border border-border min-h-[500px]"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                {selectedScreenIndex !== null && screens[selectedScreenIndex] ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 h-full">
                    {/* Screen Preview */}
                    <div className="p-6 border-r border-border flex items-center justify-center">
                      <div className="relative" style={{ maxWidth: '280px' }}>
                        <div
                          className="relative rounded-[32px] overflow-hidden border-4"
                          style={{
                            backgroundColor: 'var(--background)',
                            borderColor: 'var(--surface-elevated)'
                          }}
                        >
                          <div className="absolute top-3 left-1/2 transform -translate-x-1/2 w-24 h-7 bg-background rounded-full z-10" />
                          <div className="pt-10 pb-5 px-1">
                            <div className="relative">
                              <img
                                src={screens[selectedScreenIndex].imageUrl}
                                alt={screens[selectedScreenIndex].name}
                                className="w-full h-auto rounded-lg"
                              />
                              {/* Annotation pins */}
                              {(annotationsByScreen[selectedScreenIndex] || []).map((annotation, idx) => {
                                const tool = ANNOTATION_TOOLS[annotation.type];
                                return (
                                  <div
                                    key={annotation.id || idx}
                                    className="absolute w-8 h-8 transform -translate-x-1/2 -translate-y-1/2 cursor-pointer group/pin"
                                    style={{
                                      left: `${annotation.x}%`,
                                      top: `${annotation.y}%`,
                                    }}
                                  >
                                    <div
                                      className="w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-lg transition-transform group-hover/pin:scale-110"
                                      style={{
                                        backgroundColor: tool.color,
                                        boxShadow: `0 4px 12px ${tool.color}60`
                                      }}
                                    >
                                      {tool.icon}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-28 h-1 bg-text-muted/30 rounded-full" />
                        </div>
                      </div>
                    </div>

                    {/* Annotations List */}
                    <div className="p-6 max-h-[600px] overflow-y-auto">
                      <div className="flex items-center justify-between mb-4 pb-4 border-b border-border">
                        <span className="text-text-primary font-medium">{screens[selectedScreenIndex].name}</span>
                        <span className="text-sm text-text-muted">
                          {(annotationsByScreen[selectedScreenIndex] || []).length} notes
                        </span>
                      </div>

                      {(annotationsByScreen[selectedScreenIndex] || []).length === 0 ? (
                        <div className="text-center py-12">
                          <div className="text-4xl mb-3">📝</div>
                          <p className="text-text-muted">No annotations on this screen</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {(annotationsByScreen[selectedScreenIndex] || []).map((annotation, idx) => {
                            const tool = ANNOTATION_TOOLS[annotation.type];
                            return (
                              <div
                                key={annotation.id || idx}
                                className="p-4 rounded-xl"
                                style={{
                                  backgroundColor: `${tool.color}10`,
                                  border: `1px solid ${tool.color}30`
                                }}
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm">{tool.icon}</span>
                                    <Badge variant="active">{tool.label}</Badge>
                                  </div>
                                  {annotation.email && (
                                    <span className="text-xs text-text-muted">{annotation.email}</span>
                                  )}
                                </div>
                                <p className="text-sm text-text-primary leading-relaxed">{annotation.text}</p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full min-h-[500px]">
                    <div className="text-center">
                      <div className="text-4xl mb-3">📝</div>
                      <p className="text-text-muted">Select a screen to view annotations</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Responses Tab */}
        {activeTab === 'responses' && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
            {/* Responses List */}
            <div>
              <SectionLabel>Responses</SectionLabel>
              <div className="space-y-2">
                {responses.length === 0 ? (
                  <p className="text-text-muted text-sm">No responses yet.</p>
                ) : (
                  responses.map((response) => {
                    const rating = getResponseRating(response);
                    const isSelected = selectedResponse === response.id;
                    return (
                      <div
                        key={response.id}
                        onClick={() => setSelectedResponse(response.id)}
                        className={`
                          p-4 rounded-xl cursor-pointer transition-all duration-200
                          ${isSelected
                            ? 'bg-gold/10 border border-gold'
                            : 'bg-surface border border-border hover:border-text-muted/50'}
                        `}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className={`text-sm font-medium mb-1 ${isSelected ? 'text-gold' : 'text-text-primary'}`}>
                              {response.email || 'Anonymous'}
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-xs text-text-muted">
                                {format(new Date(response.startedAt), 'MMM d, h:mm a')}
                              </span>
                              <Badge variant="blue">{response.annotations.length} notes</Badge>
                            </div>
                          </div>
                          {rating !== null && (
                            <div className="flex items-center gap-1 text-gold">
                              <span>★</span>
                              <span className="font-medium">{rating}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Response Detail */}
            <div>
              <SectionLabel>Annotations</SectionLabel>
              <div
                className="rounded-xl border border-border min-h-[500px]"
                style={{ backgroundColor: 'var(--surface)' }}
              >
                {selected ? (
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4 pb-4 border-b border-border">
                      <span className="text-text-primary font-medium">{selected.email || 'Anonymous'}</span>
                      <span className="text-sm text-text-muted">{selected.annotations.length} notes</span>
                    </div>

                    {selected.annotations.length === 0 && selected.answers.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="text-4xl mb-3">📝</div>
                        <p className="text-text-muted">No feedback from this response</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {selected.annotations.map((annotation) => {
                          const tool = ANNOTATION_TOOLS[annotation.type];
                          const screen = screens[annotation.screenIndex];
                          return (
                            <div
                              key={annotation.id}
                              className="p-4 rounded-xl"
                              style={{
                                backgroundColor: `${tool.color}10`,
                                border: `1px solid ${tool.color}30`
                              }}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm">{tool.icon}</span>
                                  <span className="text-xs text-text-muted">{screen?.name || `Screen ${annotation.screenIndex + 1}`}</span>
                                </div>
                                <Badge variant="active">{tool.label}</Badge>
                              </div>
                              <p className="text-sm text-text-primary leading-relaxed">{annotation.text}</p>
                            </div>
                          );
                        })}

                        {selected.answers.length > 0 && (
                          <>
                            <div className="pt-4 border-t border-border mt-4">
                              <p className="text-xs text-text-muted uppercase tracking-wider mb-3">Answers</p>
                            </div>
                            {selected.answers.map((answer) => {
                              const question = answer.questions || questions.find(q => q.id === answer.questionId);
                              return (
                                <div
                                  key={answer.id}
                                  className="p-4 rounded-xl bg-surface-elevated border border-border"
                                >
                                  <p className="text-xs text-text-muted mb-2">{question?.text || 'Unknown question'}</p>
                                  <p className="text-sm text-text-primary font-medium">{answer.value}</p>
                                </div>
                              );
                            })}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full min-h-[500px]">
                    <div className="text-center">
                      <div className="text-4xl mb-3">📝</div>
                      <p className="text-text-muted">Select a response to view details</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
