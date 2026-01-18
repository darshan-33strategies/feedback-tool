import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect, notFound } from 'next/navigation';
import { ScreenUploader } from '@/components/projects/screen-uploader';
import { JSXEditor } from '@/components/projects/jsx-editor';
import { QuestionBuilder } from '@/components/projects/question-builder';
import { ShareLinkSection } from '@/components/projects/share-link-section';

// Logo component
function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div
        className="w-8 h-8 rounded-lg flex items-center justify-center"
        style={{
          backgroundColor: 'var(--gold)',
          borderRadius: '8px 8px 8px 3px',
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="3" y="5" width="10" height="1.5" rx="0.75" fill="var(--background)" />
          <rect x="3" y="8" width="7" height="1.5" rx="0.75" fill="var(--background)" />
        </svg>
      </div>
      <span
        className="text-lg text-text-primary"
        style={{ fontFamily: 'var(--font-instrument-serif)' }}
      >
        Feedback
      </span>
    </div>
  );
}

// Badge component
function Badge({ children, variant = 'default' }: { children: React.ReactNode; variant?: 'default' | 'purple' }) {
  const variants = {
    default: 'bg-gold/10 text-gold',
    purple: 'bg-purple-500/10 text-purple-400',
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
}

export default async function ProjectSetupPage({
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
    .select('*, screens (*), questions (*)')
    .eq('id', id)
    .eq('owner_id', user.id)
    .single();

  if (!project) {
    notFound();
  }

  const isAdvancedMode = project.mode === 'advanced';

  // Transform questions from snake_case to camelCase
  const transformedQuestions = (project.questions || []).map((q: any) => ({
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
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header
        className="h-[72px] px-12 border-b border-border flex items-center justify-between"
        style={{ backgroundColor: 'var(--surface)' }}
      >
        <div className="flex items-center gap-8">
          <a href="/dashboard">
            <Logo />
          </a>
          <div className="flex items-center gap-3">
            <a
              href="/dashboard"
              className="text-text-muted hover:text-text-primary text-sm transition-colors"
            >
              Projects
            </a>
            <span className="text-text-muted">/</span>
            <h1
              className="text-lg text-text-primary"
              style={{ fontFamily: 'var(--font-instrument-serif)' }}
            >
              {project.name}
            </h1>
            <Badge variant={isAdvancedMode ? 'purple' : 'default'}>
              {isAdvancedMode ? '⚡ JSX' : '🖼️ Images'}
            </Badge>
          </div>
        </div>
        <a
          href={`/projects/${id}`}
          className="px-5 py-2.5 bg-gold text-background rounded-xl font-medium text-sm hover:shadow-lg hover:shadow-gold/20 transition-all"
        >
          View Responses
        </a>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-12 py-10 max-w-[1000px] mx-auto w-full">
        {/* Section Header */}
        <div className="mb-10">
          <h2
            className="text-[32px] leading-tight text-text-primary mb-2"
            style={{ fontFamily: 'var(--font-instrument-serif)' }}
          >
            Project Setup
          </h2>
          <p className="text-text-muted">
            Configure your prototype and questions for testers
          </p>
        </div>

        <div className="space-y-10">
          {/* Show JSX Editor for advanced mode, Screen Uploader for simple mode */}
          {isAdvancedMode ? (
            <JSXEditor projectId={id} initialCode={project.jsx_code || undefined} />
          ) : (
            <ScreenUploader projectId={id} screens={project.screens || []} />
          )}

          {/* Questions - show screen linking only for simple mode */}
          <QuestionBuilder
            projectId={id}
            questions={transformedQuestions}
            screens={project.screens || []}
            mode={project.mode}
          />

          <ShareLinkSection projectId={id} />
        </div>
      </main>
    </div>
  );
}