/** Public origin that should rank. Never let the Railway hostname become this. */
export const CANONICAL_SITE_ORIGIN = 'https://gearandsteer.com'

export function hostnameFromHostHeader(host: string): string {
  return host.split(',')[0]?.trim().split(':')[0]?.toLowerCase() ?? ''
}

/** True for Railway’s generated public domains (`*.up.railway.app`). */
export function isRailwayPublicHost(host: string): boolean {
  const hostname = hostnameFromHostHeader(host)
  return hostname.endsWith('.up.railway.app') || hostname.endsWith('.railway.app')
}

/** True for Vercel's generated domains (`*.vercel.app`), production and preview. */
export function isVercelGeneratedHost(host: string): boolean {
  return hostnameFromHostHeader(host).endsWith('.vercel.app')
}

export function isRailwayOrigin(url: string): boolean {
  try {
    return isRailwayPublicHost(new URL(url).host)
  } catch {
    return /railway\.app/i.test(url)
  }
}
