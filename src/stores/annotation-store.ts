import { create } from 'zustand';
import { nanoid } from 'nanoid';
import type { Annotation, AnnotationType } from '@/types';

interface AnnotationState {
  annotations: Annotation[];
  selectedId: string | null;
  activeTool: AnnotationType | null;
  pendingPosition: { x: number; y: number } | null;
  currentScreenIndex: number;

  // Actions
  addAnnotation: (data: Omit<Annotation, 'id' | 'createdAt'>) => void;
  removeAnnotation: (id: string) => void;
  selectAnnotation: (id: string | null) => void;
  setActiveTool: (tool: AnnotationType | null) => void;
  setPendingPosition: (pos: { x: number; y: number } | null) => void;
  setCurrentScreen: (index: number) => void;
  getScreenAnnotations: () => Annotation[];
  reset: () => void;
}

export const useAnnotationStore = create<AnnotationState>((set, get) => ({
  annotations: [],
  selectedId: null,
  activeTool: null,
  pendingPosition: null,
  currentScreenIndex: 0,

  addAnnotation: (data) => {
    const annotation: Annotation = {
      ...data,
      id: nanoid(),
      x: Math.max(0, Math.min(100, data.x)),
      y: Math.max(0, Math.min(100, data.y)),
      createdAt: new Date(),
    };
    set((state) => ({
      annotations: [...state.annotations, annotation],
      activeTool: null,
      pendingPosition: null,
    }));
  },

  removeAnnotation: (id) => {
    set((state) => ({
      annotations: state.annotations.filter((a) => a.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    }));
  },

  selectAnnotation: (id) => set({ selectedId: id }),

  setActiveTool: (tool) => set({ activeTool: tool, selectedId: null }),

  setPendingPosition: (pos) => set({ pendingPosition: pos }),

  setCurrentScreen: (index) => set({ currentScreenIndex: index, selectedId: null }),

  getScreenAnnotations: () => {
    const { annotations, currentScreenIndex } = get();
    return annotations.filter((a) => a.screenIndex === currentScreenIndex);
  },

  reset: () => set({
    annotations: [],
    selectedId: null,
    activeTool: null,
    pendingPosition: null,
    currentScreenIndex: 0,
  }),
}));