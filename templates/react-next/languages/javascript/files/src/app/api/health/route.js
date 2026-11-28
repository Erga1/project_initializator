import { NextResponse } from 'next/server.js';
import { env } from '../../../lib/env.js';

export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json({
    status: 'ok',
    appName: env.appName,
    timestamp: new Date().toISOString(),
  });
}
