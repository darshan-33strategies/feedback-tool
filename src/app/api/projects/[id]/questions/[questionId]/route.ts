import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET /api/projects/[id]/questions/[questionId] - Get a single question
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string; questionId: string }> }
) {
  const { id: projectId, questionId } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: question, error } = await supabase
    .from('questions')
    .select('*')
    .eq('id', questionId)
    .eq('project_id', projectId)
    .single();

  if (error || !question) {
    return NextResponse.json({ error: 'Question not found' }, { status: 404 });
  }

  return NextResponse.json(question);
}

// PATCH /api/projects/[id]/questions/[questionId] - Update a question
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; questionId: string }> }
) {
  const { id: projectId, questionId } = await params;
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

  // Validate type if being updated
  if (body.type) {
    const validTypes = ['rating', 'choice', 'text'];
    if (!validTypes.includes(body.type)) {
      return NextResponse.json(
        { error: `Invalid question type. Must be one of: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }
  }

  // Validate options if type is choice
  if (body.type === 'choice' && body.options !== undefined) {
    if (!Array.isArray(body.options) || body.options.length === 0) {
      return NextResponse.json(
        { error: 'Options array is required for choice type questions' },
        { status: 400 }
      );
    }
  }

  const { data: question, error } = await supabase
    .from('questions')
    .update(body)
    .eq('id', questionId)
    .eq('project_id', projectId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!question) {
    return NextResponse.json({ error: 'Question not found' }, { status: 404 });
  }

  return NextResponse.json(question);
}

// DELETE /api/projects/[id]/questions/[questionId] - Delete a question
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string; questionId: string }> }
) {
  const { id: projectId, questionId } = await params;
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

  const { error } = await supabase
    .from('questions')
    .delete()
    .eq('id', questionId)
    .eq('project_id', projectId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}