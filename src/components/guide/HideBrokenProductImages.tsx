'use client'

import { useEffect } from 'react'
import { isPlaceholderImageUrl } from '@/utils/productImageUrl'

function isProductImage(img: HTMLImageElement): boolean {
  if (img.classList.contains('compare-img')) return true
  return Boolean(
    img.closest(
      '.product-image, .product-image-wrap, .pick-image, .compare-img-cell, .deal-image, .deal-related-img',
    ),
  )
}

function isBrokenProductImage(img: HTMLImageElement): boolean {
  const src = img.getAttribute('src') || img.currentSrc || ''
  if (isPlaceholderImageUrl(src) || /\/PLACEHOLDER(?:\?|$)/i.test(src)) return true
  if (!img.complete) return false
  return img.naturalWidth === 0
}

function hideBrokenImage(img: HTMLImageElement) {
  img.setAttribute('data-broken-product-image', '')
  img.hidden = true
  img.style.display = 'none'
}

function syncBrokenProductImages(root: Element) {
  const images = [...root.querySelectorAll('img')].filter(isProductImage)
  for (const img of images) {
    if (isBrokenProductImage(img)) hideBrokenImage(img)
  }

  const photoRow = root.querySelector('table.compare tr:has(.compare-img-cell)')
  if (photoRow instanceof HTMLElement) {
    const rowImages = [...photoRow.querySelectorAll('img')]
    if (rowImages.length > 0 && rowImages.every(isBrokenProductImage)) {
      photoRow.hidden = true
      photoRow.style.display = 'none'
    }
  }

  if (images.length > 0 && images.every(isBrokenProductImage)) {
    root.classList.add('hide-product-images')
  }
}

/** Hides failed Amazon/product images so users never see the broken-image icon. */
export default function HideBrokenProductImages() {
  useEffect(() => {
    const root = document.querySelector('.guide-page')
    if (!root) return

    const onError = (event: Event) => {
      const target = event.target
      if (!(target instanceof HTMLImageElement) || !isProductImage(target)) return
      hideBrokenImage(target)
      syncBrokenProductImages(root)
    }

    root.addEventListener('error', onError, true)
    syncBrokenProductImages(root)

    return () => {
      root.removeEventListener('error', onError, true)
    }
  }, [])

  return null
}
