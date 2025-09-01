import { NextResponse } from 'next/server';
import { NextMiddleware } from '../types';

export const apiRoutesMiddleware: NextMiddleware = (request) => {
  const { pathname } = request.nextUrl;

  // Skip middleware for setup page and API routes
  if (pathname.startsWith('/api')) {
    return NextResponse.next();
  }
};
