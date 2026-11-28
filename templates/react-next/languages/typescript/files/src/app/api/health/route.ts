import { NextResponse } from 'next/server.js';
import type { HealthResponse } from '../../../types';
import { env } from '../../../lib/env';

export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json<HealthResponse>({
    status: 'ok',
    appName: env.appName,
    timestamp: new Date().toISOString(),
  });
}
