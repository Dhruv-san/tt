import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const hostname = request.headers.get('host') || '';

  // Main domains list
  const mainDomains = [
    'tt-crju.onrender.com',
    'localhost:3000',
    'localhost:3001',
    'localhost:3002',
    'localhost:3003',
    'localhost:3004',
    'scorevault.in',
    'www.scorevault.in'
  ];

  // Extract subdomain logic
  let subdomain = '';
  const isMainDomain = mainDomains.some(d => hostname.includes(d));

  if (!isMainDomain && hostname.includes('.scorevault.in')) {
    subdomain = hostname.split('.scorevault.in')[0];
  } else if (!isMainDomain && hostname.includes('.onrender.com')) {
    // Handling staging/deployment URLs
    const parts = hostname.split('.');
    if (parts.length > 3) {
      subdomain = parts[0];
    }
  }

  // Rewrite logic for white-labeling
  if (subdomain && subdomain !== 'www' && subdomain !== 'api' && subdomain !== 'admin') {
    // Inject the subdomain into headers for the app to consume branding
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
