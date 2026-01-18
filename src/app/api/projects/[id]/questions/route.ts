import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/projects/[id]/questions - List all questions for a project
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: projectId } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: questions, error } = await supabase
    .from('questions')
    .select('*')
    .eq('project_id', projectId)
    .order('order_index', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(questions);
}

// POST /api/projects/[id]/questions - Add a question to a project
export async function POST(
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

  const body = await request.json();
  const { type, text, required = true, screen_ref, options, scale, order_index } = body;

  if (!type || !text) {
    return NextResponse.json({ error: 'Type and text are required' }, { status: 400 });
  }

  // Validate question type
  const validTypes = ['rating', 'choice', 'text'];
  if (!validTypes.includes(type)) {
    return NextResponse.json(
      { error: `Invalid question type. Must be one of: ${validTypes.join(', ')}` },
      { status: 400 }
    );
  }

  // Validate options for choice type
  if (type === 'choice' && (!options || !Array.isArray(options) || options.length === 0)) {
    return NextResponse.json(
      { error: 'Options array is required for choice type questions' },
      { status: 400 }
    );
  }

  const { data: question, error } = await supabase
    .from('questions')
    .insert({
      project_id: projectId,
      type,
      text,
      required,
      screen_ref,
      options,
      scale: scale ?? 5,
      order_index: order_index ?? 0,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(question, { status: 201 });
}