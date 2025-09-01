import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { apiRoutesMiddleware } from './middlewares/apiRoutesMiddleware';
import { dbMiddleware } from './middlewares/dbMiddleware';
import { staticFilesMiddleware } from './middlewares/staticFilesMiddleware';
import { NextMiddleware } from './types';

export const runtime = 'nodejs';

const middlewareChain: NextMiddleware[] = [
  staticFilesMiddleware,
  dbMiddleware,
  apiRoutesMiddleware,
];

export function middleware(request: NextRequest) {
  for (const middleware of middlewareChain) {
    const response = middleware(request);
    if (response) {
      return response;
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
