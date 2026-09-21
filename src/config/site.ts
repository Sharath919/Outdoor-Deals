import { CANONICAL_SITE_ORIGIN, isRailwayOrigin } from '@/utils/canonicalHost'

/** Fallback when site URL env is unset. */
const DEFAULT_SITE_URL = CANONICAL_SITE_ORIGIN

function normalizeSiteOrigin(raw: string | undefined): string {
  const trimmed = raw?.trim().replace(/\/$/, '')
  if (!trimmed) return DEFAULT_SITE_URL
  if (isRailwayOrigin(trimmed)) return DEFAULT_SITE_URL
  return trimmed
}

function resolveSiteOrigin(): string {
  if (typeof window !== 'undefined' && window.__OUTDOOR_DEALS_ENV__?.siteUrl) {
    return normalizeSiteOrigin(window.__OUTDOOR_DEALS_ENV__.siteUrl)
  }
  if (typeof process !== 'undefined' && process.env) {
    const fromNode =
      process.env.SITE_URL ??
      process.env.NEXT_PUBLIC_SITE_URL ??
      process.env.VITE_SITE_URL
    if (fromNode) return normalizeSiteOrigin(fromNode)
  }
  return DEFAULT_SITE_URL
}

export function getSiteUrl(): string {
  return resolveSiteOrigin()
}

export const SITE_URL = resolveSiteOrigin()

export const SITE_OG_IMAGE = `${SITE_URL}/og/default.jpg`

export function siteUrl(path = ''): string {
  if (!path || path === '/') return `${SITE_URL}/`
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${SITE_URL}${normalized}`
}

export function canonicalFromPathname(pathname: string): string {
  const path = pathname || '/'
  const trimmed = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path
  return siteUrl(trimmed || '/')
}

export function resolveShareImageUrl(url: string | null | undefined): string {
  if (!url?.trim()) return SITE_OG_IMAGE
  const value = url.trim()
  if (value.startsWith('/')) return `${SITE_URL}${value}`
  return value
}
