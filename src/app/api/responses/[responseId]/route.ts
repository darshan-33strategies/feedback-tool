import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// PATCH /api/responses/[responseId] - Complete a response
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ responseId: string }> }
) {
  const { responseId } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: response, error } = await supabase
    .from('responses')
    .update({ completed_at: new Date().toISOString() })
    .eq('id', responseId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(response);
}