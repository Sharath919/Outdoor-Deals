/** True when src is empty or a stub/placeholder, not a real product image URL. */
export function isPlaceholderImageUrl(url: string | null | undefined): boolean {
  if (!url?.trim()) return true
  const u = url.trim()
  if (/^PLACEHOLDER$/i.test(u)) return true
  return /placeholder|example\.com|via\.placeholder|placehold\.co|YOUR_IMAGE|INSERT_IMAGE|REPLACE\s+WITH|\[image\s*url\]|\[REPLACE|image pending/i.test(
    u,
  )
}

/** Real http(s) product image URL, or null when missing/stub. */
export function usableProductImageUrl(url: string | null | undefined): string | null {
  const trimmed = url?.trim() ?? ''
  if (!trimmed || isPlaceholderImageUrl(trimmed)) return null
  return trimmed
}

const IMG_SRC_RE = /<img\b[^>]*\bsrc=["']([^"']*)["'][^>]*>/gi

export function extractImgSrcs(html: string): string[] {
  const srcs: string[] = []
  IMG_SRC_RE.lastIndex = 0
  let match: RegExpExecArray | null
  while ((match = IMG_SRC_RE.exec(html)) !== null) {
    srcs.push(match[1])
  }
  return srcs
}

/** Remove img tags whose src is a placeholder stub. Leaves real images in place. */
export function stripUnusableImgTags(html: string): string {
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    const src = tag.match(/\bsrc=["']([^"']*)["']/i)?.[1]
    return isPlaceholderImageUrl(src) ? '' : tag
  })
}

/**
 * Per-article version of the admin "hide product images" toggle.
 * Hide when the global flag is off, or when this article has no usable
 * product photos (PLACEHOLDER / missing URLs).
 */
export function articleShouldShowProductImages(
  globalShow: boolean,
  products: Array<{ image_url?: string | null }>,
  html = '',
): boolean {
  if (!globalShow) return false

  if (products.length > 0) {
    return products.every((product) => Boolean(usableProductImageUrl(product.image_url)))
  }

  const srcs = extractImgSrcs(html)
  if (srcs.length === 0) return true
  return srcs.every((src) => !isPlaceholderImageUrl(src))
}
