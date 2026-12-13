import { NextRequest, NextResponse } from 'next/server'
import { SESSION_COOKIE } from '@/lib/session'

/**
 * Demo build: the admin pages need you to be signed in, like the real app.
 * Any sample account works with the demo password (see the README).
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const signedIn = Boolean(request.cookies.get(SESSION_COOKIE)?.value)

  if (pathname === '/login') {
    return signedIn ? NextResponse.redirect(new URL('/admin/dashboard', request.url)) : NextResponse.next()
  }
  if (!signedIn) return NextResponse.redirect(new URL('/login', request.url))
  return NextResponse.next()
}

export const config = {
  matcher: ['/login', '/admin/:path*'],
}
