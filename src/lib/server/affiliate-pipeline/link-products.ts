import type { SupabaseClient } from '@supabase/supabase-js'
import type { HydratedProduct } from './types'
import { usableProductImageUrl } from './image-utils'

function parsePriceCents(priceRange: string | null | undefined): number | null {
  if (!priceRange) return null
  const match = priceRange.replace(/,/g, '').match(/\$?\s*(\d+(?:\.\d{2})?)/)
  if (!match) return null
  return Math.round(parseFloat(match[1]) * 100)
}

export async function linkProductsToArticle(
  supabase: SupabaseClient,
  articleId: string,
  products: HydratedProduct[],
  category: string | null,
): Promise<void> {
  await supabase.from('article_products').delete().eq('article_id', articleId)

  let linkedCount = 0
  for (let rank = 0; rank < products.length; rank++) {
    const product = products[rank]
    const affiliateUrl = product.affiliate_url?.trim()
    if (!affiliateUrl || affiliateUrl === 'https://www.amazon.com/dp/') continue

    const asinRaw = product.asin?.trim() || ''
    const asin = /^[A-Z0-9]{10}$/i.test(asinRaw) ? asinRaw.toUpperCase() : null

    const title = product.name?.trim() || `Product ${asin ?? 'unknown'}`
    const imageUrl = usableProductImageUrl(product.image_url)

    let productId: string | null = null

    if (asin) {
      const { data: existing } = await supabase
        .from('products')
        .select('id')
        .eq('asin', asin)
        .maybeSingle()

      if (existing?.id) {
        productId = existing.id
        await supabase
          .from('products')
          .update({
            title,
            image_url: imageUrl,
            affiliate_url: affiliateUrl,
            category: category ?? undefined,
            last_price_cents: parsePriceCents(product.price_range),
            last_checked_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', productId)
      }
    }

    if (!productId) {
      const { data: inserted, error } = await supabase
        .from('products')
        .insert({
          asin,
          title,
          image_url: imageUrl,
          affiliate_url: affiliateUrl,
          category,
          last_price_cents: parsePriceCents(product.price_range),
          last_checked_at: new Date().toISOString(),
        })
        .select('id')
        .single()

      if (error) {
        console.error('[affiliate-pipeline] product insert failed:', error.message)
        continue
      }
      productId = inserted.id
    }

    await supabase.from('article_products').upsert({
      article_id: articleId,
      product_id: productId,
      rank,
    })
    linkedCount++
  }

  console.log(
    `[affiliate-pipeline] linked ${linkedCount}/${products.length} products to article ${articleId}`,
  )
}
