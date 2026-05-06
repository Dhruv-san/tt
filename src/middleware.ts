import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const hostname = request.headers.get('host') || '';

  // Define allowed domains (main platform)
  const mainDomains = ['tt-crju.onrender.com', 'localhost:3000', 'scorevault.in'];

  // Extract subdomain
  let subdomain = '';
  if (!mainDomains.includes(hostname)) {
    subdomain = hostname.split('.')[0];
  }

  // If a subdomain is detected, we can pass it as a header or rewrite
  if (subdomain && subdomain !== 'www') {
    const response = NextResponse.next();
    response.headers.set('x-institute-subdomain', subdomain);
    return response;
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
