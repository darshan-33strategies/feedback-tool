import type { Response, Annotation, Answer, Question, Screen } from '@/types';

interface ResponseWithRelations extends Response {
  annotations: Annotation[];
  answers: (Answer & { questions?: Question })[];
}

function escapeCSV(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  // Escape quotes and wrap in quotes if contains comma, quote, or newline
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportToCSV(
  responses: ResponseWithRelations[],
  questions: Question[],
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _screens: Screen[]
): string {
  const lines: string[] = [];

  // Header row
  const headers = [
    'Response ID',
    'Email',
    'Started At',
    'Completed At',
    'Annotation Count',
    ...questions.map(q => q.text),
  ];
  lines.push(headers.map(escapeCSV).join(','));

  // Data rows
  for (const response of responses) {
    const row: (string | number)[] = [
      response.id,
      response.email || '',
      response.startedAt instanceof Date
        ? response.startedAt.toISOString()
        : String(response.startedAt),
      response.completedAt
        ? (response.completedAt instanceof Date
          ? response.completedAt.toISOString()
          : String(response.completedAt))
        : '',
      response.annotations.length,
    ];

    // Add answers for each question
    for (const question of questions) {
      const answer = response.answers.find(a => a.questionId === question.id);
      row.push(answer?.value || '');
    }

    lines.push(row.map(escapeCSV).join(','));
  }

  return lines.join('\n');
}

export function exportAnnotationsToCSV(
  responses: ResponseWithRelations[],
  screens: Screen[]
): string {
  const lines: string[] = [];

  // Header row
  const headers = [
    'Response ID',
    'Email',
    'Type',
    'Screen',
    'X Position',
    'Y Position',
    'Text',
    'Created At',
  ];
  lines.push(headers.map(escapeCSV).join(','));

  // Data rows
  for (const response of responses) {
    for (const annotation of response.annotations) {
      const screen = screens[annotation.screenIndex];
      const row = [
        response.id,
        response.email || '',
        annotation.type,
        screen?.name || `Screen ${annotation.screenIndex + 1}`,
        annotation.x.toFixed(2),
        annotation.y.toFixed(2),
        annotation.text,
        annotation.createdAt instanceof Date
          ? annotation.createdAt.toISOString()
          : String(annotation.createdAt),
      ];
      lines.push(row.map(escapeCSV).join(','));
    }
  }

  return lines.join('\n');
}

export function downloadCSV(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
