import { NextRequest, NextResponse } from 'next/server'
import { SITE_URL } from '@/config/site'
import {
  CANONICAL_SITE_ORIGIN,
  isRailwayOrigin,
  isRailwayPublicHost,
  isVercelGeneratedHost,
} from '@/utils/canonicalHost'

/**
 * Railway’s `*.up.railway.app` host must never rank.
 * 301 every public page to the same path on gearandsteer.com.
 * API routes (including /api/health) stay on the Railway host so deploys don’t fail.
 */
export function middleware(request: NextRequest) {
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || ''
  if (isVercelGeneratedHost(host)) {
    // Keep *.vercel.app usable for testing, but never let it be indexed.
    const response = NextResponse.next()
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return response
  }
  if (!isRailwayPublicHost(host)) {
    return NextResponse.next()
  }

  const origin = isRailwayOrigin(SITE_URL) ? CANONICAL_SITE_ORIGIN : SITE_URL
  const dest = new URL(request.nextUrl.pathname + request.nextUrl.search, origin)
  const response = NextResponse.redirect(dest, 301)
  response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
