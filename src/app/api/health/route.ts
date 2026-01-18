import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  version: string;
  checks: {
    database: 'ok' | 'error';
    supabase: 'ok' | 'error';
  };
  uptime: number;
}

const startTime = Date.now();

export async function GET() {
  const checks: HealthStatus['checks'] = {
    database: 'ok',
    supabase: 'ok',
  };

  let status: HealthStatus['status'] = 'healthy';

  // Check Supabase connection
  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from('projects').select('id').limit(1);
    if (error) {
      checks.database = 'error';
      checks.supabase = 'error';
      status = 'degraded';
    }
  } catch {
    checks.database = 'error';
    checks.supabase = 'error';
    status = 'unhealthy';
  }

  const response: HealthStatus = {
    status,
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    checks,
    uptime: Math.floor((Date.now() - startTime) / 1000),
  };

  const httpStatus = status === 'healthy' ? 200 : status === 'degraded' ? 200 : 503;

  return NextResponse.json(response, { status: httpStatus });
}
