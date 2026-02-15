import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { securityHeaders } from '@/lib/security';
import { authRateLimit } from '@/lib/rateLimit';

export function middleware(request: NextRequest) {
  const isProduction = process.env.NODE_ENV === 'production';
  const protocol = request.headers.get('x-forwarded-proto') || request.nextUrl.protocol.replace(':', '');

  if (isProduction && protocol !== 'https') {
    const secureUrl = new URL(request.nextUrl);
    secureUrl.protocol = 'https:';
    return NextResponse.redirect(secureUrl, { status: 308 });
  }

  const response = NextResponse.next();

  // Добавляем security headers ко всем ответам
  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  // Rate limiting для API endpoints
  if (request.nextUrl.pathname.startsWith('/api/')) {
    // Для auth endpoints используем строгий rate limit
    if (request.nextUrl.pathname.startsWith('/api/auth/')) {
      // Rate limiting будет обрабатываться в самих route handlers
      // Здесь только добавляем headers
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};

