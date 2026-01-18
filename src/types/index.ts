// Feedback Tool - TypeScript Type Definitions
// These types match the database schema (camelCase in TS, snake_case in DB)

// =============================================================================
// Enums / Union Types
// =============================================================================

export type PrototypeMode = 'simple' | 'advanced';
export type QuestionType = 'rating' | 'choice' | 'text';
export type AnnotationType = 'comment' | 'suggestion' | 'issue' | 'love';

// =============================================================================
// Settings Interfaces
// =============================================================================

export interface ProjectSettings {
  requireEmail: boolean;
  allowAnnotations: boolean;
}

// =============================================================================
// Core Entity Interfaces
// =============================================================================

export interface Project {
  id: string;
  name: string;
  mode: PrototypeMode;
  jsxCode?: string;
  settings: ProjectSettings;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Screen {
  id: string;
  projectId: string;
  name: string;
  imageUrl: string;
  orderIndex: number;
  createdAt: Date;
}

export interface Question {
  id: string;
  projectId: string;
  type: QuestionType;
  text: string;
  required: boolean;
  screenRef?: number;
  options?: string[];
  scale?: number;
  orderIndex: number;
  createdAt: Date;
}

export interface Response {
  id: string;
  projectId: string;
  email?: string;
  userAgent?: string;
  startedAt: Date;
  completedAt?: Date;
}

export interface Annotation {
  id: string;
  responseId: string;
  type: AnnotationType;
  screenIndex: number;
  x: number;
  y: number;
  text: string;
  createdAt: Date;
}

export interface Answer {
  id: string;
  responseId: string;
  questionId: string;
  value: string;
  createdAt: Date;
}

// =============================================================================
// Constants
// =============================================================================

export const ANNOTATION_TOOLS: Record<AnnotationType, {
  icon: string;
  label: string;
  color: string;
  bgColor: string;
}> = {
  comment: { icon: '💬', label: 'Comment', color: '#3b82f6', bgColor: 'rgba(59, 130, 246, 0.12)' },
  suggestion: { icon: '💡', label: 'Suggestion', color: '#D4A84B', bgColor: 'rgba(212, 168, 75, 0.12)' },
  issue: { icon: '⚠️', label: 'Issue', color: '#ef4444', bgColor: 'rgba(239, 68, 68, 0.12)' },
  love: { icon: '❤️', label: 'Love it', color: '#22c55e', bgColor: 'rgba(34, 197, 94, 0.12)' },
};
