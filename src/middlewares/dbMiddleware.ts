import { NextResponse } from 'next/server';
import { dbChecker } from '../db';
import { NextMiddleware } from '../types';

export const dbMiddleware: NextMiddleware = (request) => {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/setup')) {
    return NextResponse.next();
  }

  const isDbReady = dbChecker.checkOrCreateSync();
  if (!isDbReady) {
    return NextResponse.redirect(new URL('/setup', request.url));
  }
};
