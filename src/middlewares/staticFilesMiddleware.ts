import { NextResponse } from 'next/server';
import { NextMiddleware } from '../types';

export const staticFilesMiddleware: NextMiddleware = (request) => {
  const { pathname } = request.nextUrl;

  // Skip middleware for static files
  if (pathname.startsWith('/_next') || pathname.startsWith('/favicon')) {
    return NextResponse.next();
  }
};
