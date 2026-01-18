import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { ResponseDashboard } from '@/components/dashboard';
import Link from 'next/link';

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: project } = await supabase
    .from('projects')
    .select(`
      *,
      screens (*),
      questions (*),
      responses (
        *,
        annotations (*),
        answers (*, questions (*))
      )
    `)
    .eq('id', id)
    .eq('owner_id', user.id)
    .single();

  if (!project) {
    notFound();
  }

  // Sort data
  const screens = (project.screens || []).sort((a: any, b: any) => a.order_index - b.order_index);
  const questions = (project.questions || []).sort((a: any, b: any) => a.order_index - b.order_index);
  const responses = (project.responses || []).sort((a: any, b: any) =>
    new Date(b.started_at).getTime() - new Date(a.started_at).getTime()
  );

  // Transform snake_case to camelCase for components
  const transformedResponses = responses.map((r: any) => ({
    id: r.id,
    projectId: r.project_id,
    email: r.email,
    userAgent: r.user_agent,
    startedAt: r.started_at,
    completedAt: r.completed_at,
    annotations: (r.annotations || []).map((a: any) => ({
      id: a.id,
      responseId: a.response_id,
      type: a.type,
      screenIndex: a.screen_index,
      x: parseFloat(a.x),
      y: parseFloat(a.y),
      text: a.text,
      createdAt: a.created_at,
    })),
    answers: (r.answers || []).map((a: any) => ({
      id: a.id,
      responseId: a.response_id,
      questionId: a.question_id,
      value: a.value,
      createdAt: a.created_at,
      questions: a.questions ? {
        id: a.questions.id,
        text: a.questions.text,
        type: a.questions.type,
      } : undefined,
    })),
  }));

  const transformedScreens = screens.map((s: any) => ({
    id: s.id,
    projectId: s.project_id,
    name: s.name,
    imageUrl: s.image_url,
    orderIndex: s.order_index,
    createdAt: s.created_at,
  }));

  const transformedQuestions = questions.map((q: any) => ({
    id: q.id,
    projectId: q.project_id,
    type: q.type,
    text: q.text,
    required: q.required,
    screenRef: q.screen_ref,
    options: q.options,
    scale: q.scale,
    orderIndex: q.order_index,
    createdAt: q.created_at,
  }));

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-surface">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <Link href="/dashboard" className="text-text-muted hover:text-text-primary text-sm">
              &larr; Dashboard
            </Link>
            <h1 className="text-xl font-serif text-text-primary mt-1">{project.name}</h1>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/projects/${id}/setup`}
              className="px-4 py-2 bg-surface-elevated text-text-secondary rounded-md text-sm hover:text-text-primary"
            >
              Edit Project
            </Link>
            <Link
              href={`/test/${id}`}
              target="_blank"
              className="px-4 py-2 bg-gold text-background rounded-md text-sm font-medium"
            >
              Open Test Link
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <ResponseDashboard
          responses={transformedResponses}
          questions={transformedQuestions}
          screens={transformedScreens}
        />
      </main>
    </div>
  );
}
