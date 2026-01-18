import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/projects/[id]/responses - List all responses for a project (owner only)
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Verify project ownership
  const { data: project } = await supabase
    .from('projects')
    .select('id')
    .eq('id', projectId)
    .eq('owner_id', user.id)
    .single();

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  const { data: responses, error } = await supabase
    .from('responses')
    .select(`
      *,
      annotations (*),
      answers (*, questions (*))
    `)
    .eq('project_id', projectId)
    .order('started_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(responses);
}

// POST /api/projects/[id]/responses - Create a new response (public for testers)
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await params;
  const supabase = await createServerSupabaseClient();

  const body = await request.json();
  const { email } = body;
  const userAgent = request.headers.get('user-agent') || undefined;

  const { data: response, error } = await supabase
    .from('responses')
    .insert({
      project_id: projectId,
      email,
      user_agent: userAgent,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(response, { status: 201 });
}