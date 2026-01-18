'use client';

import { exportToCSV, exportAnnotationsToCSV, downloadCSV } from '@/lib/export';
import type { Response, Annotation, Answer, Question, Screen } from '@/types';

interface ResponseWithRelations extends Response {
  annotations: Annotation[];
  answers: (Answer & { questions?: Question })[];
}

export function useExport(
  responses: ResponseWithRelations[],
  questions: Question[],
  screens: Screen[],
  projectName: string
) {
  function exportResponses() {
    const csv = exportToCSV(responses, questions, screens);
    const filename = `${projectName.replace(/\s+/g, '-').toLowerCase()}-responses-${Date.now()}.csv`;
    downloadCSV(csv, filename);
  }

  function exportAnnotations() {
    const csv = exportAnnotationsToCSV(responses, screens);
    const filename = `${projectName.replace(/\s+/g, '-').toLowerCase()}-annotations-${Date.now()}.csv`;
    downloadCSV(csv, filename);
  }

  return { exportResponses, exportAnnotations };
}