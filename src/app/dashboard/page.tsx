import { createServerSupabaseClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { ProjectList } from '@/components/projects/project-list';
import { Button } from '@/components/ui/button';

// Logo component matching prototype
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

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: projects } = await supabase
    .from('projects')
    .select(`
      *,
      screens (count),
      responses (count)
    `)
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false });

  const totalResponses = projects?.reduce((sum, p) => sum + (p.responses?.[0]?.count || 0), 0) || 0;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header
        className="h-[72px] px-12 border-b border-border flex items-center justify-between"
        style={{ backgroundColor: 'var(--surface)' }}
      >
        <Logo />
        <div className="flex items-center gap-4">
          <span className="text-sm text-text-muted">{user.email}</span>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="text-sm text-text-secondary hover:text-text-primary transition-colors"
            >
              Sign out
            </button>
          </form>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-12 py-12 max-w-[900px] mx-auto w-full">
        {/* Page Title */}
        <div className="mb-12">
          <h1
            className="text-[42px] leading-tight text-text-primary mb-2"
            style={{ fontFamily: 'var(--font-instrument-serif)' }}
          >
            Your Projects
          </h1>
          <p className="text-text-muted">
            {projects?.length || 0} projects · {totalResponses} total responses
          </p>
        </div>

        {/* New Project Button */}
        <div className="flex justify-end mb-8">
          <a href="/projects/new">
            <Button icon="＋">New Project</Button>
          </a>
        </div>

        {/* Project List */}
        <ProjectList projects={projects || []} />
      </main>
    </div>
  );
}
