import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// POST /api/responses/[responseId]/annotations - Add annotation to response
export async function POST(
  request: Request,
  { params }: { params: Promise<{ responseId: string }> }
) {
  const { responseId } = await params;
  const supabase = await createServerSupabaseClient();

  const body = await request.json();
  const { type, screen_index, x, y, text } = body;

  if (!type || screen_index === undefined || x === undefined || y === undefined || !text) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const { data: annotation, error } = await supabase
    .from('annotations')
    .insert({
      response_id: responseId,
      type,
      screen_index,
      x,
      y,
      text,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(annotation, { status: 201 });
}