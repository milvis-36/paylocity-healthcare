import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export type NextMiddleware = (
  request: NextRequest,
) => undefined | NextResponse | Promise<NextResponse>;
