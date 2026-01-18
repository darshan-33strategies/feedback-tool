import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// POST /api/responses/[responseId]/answers - Add answer to response
export async function POST(
  request: Request,
  { params }: { params: Promise<{ responseId: string }> }
) {
  const { responseId } = await params;
  const supabase = await createServerSupabaseClient();

  const body = await request.json();
  const { question_id, value } = body;

  if (!question_id || value === undefined) {
    return NextResponse.json({ error: 'question_id and value are required' }, { status: 400 });
  }

  const { data: answer, error } = await supabase
    .from('answers')
    .insert({
      response_id: responseId,
      question_id,
      value: String(value),
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(answer, { status: 201 });
}