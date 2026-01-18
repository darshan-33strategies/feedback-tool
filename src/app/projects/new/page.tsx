import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { CreateProjectForm } from '@/components/projects/create-project-form';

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

export default async function NewProjectPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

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
            <span className="text-sm text-text-secondary">New Project</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-12 py-12 max-w-[700px] mx-auto w-full">
        <div className="mb-10">
          <h1
            className="text-[32px] leading-tight text-text-primary mb-2"
            style={{ fontFamily: 'var(--font-instrument-serif)' }}
          >
            Create New Project
          </h1>
          <p className="text-text-muted">
            Set up a new feedback collection project
          </p>
        </div>

        <CreateProjectForm />
      </main>
    </div>
  );
}