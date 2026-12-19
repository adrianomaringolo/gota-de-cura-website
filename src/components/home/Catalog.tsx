'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { CategoryTile } from '@/components/products/CategoryTile'
import { Container, SectionHead } from '@/components/site/Section'
import { productTypes } from '@/lib/product-types'
import { belongsToShelf } from '@/lib/products'
import type { ProductType } from '@/lib/types'
import { ProductsService } from '@/services/products'

export function Catalog() {
  const t = useTranslations('catalog')
  // Null while loading: showing every tile first would make the empty shelves
  // flash and then vanish. If the fetch fails, fall back to all of them.
  const [shelves, setShelves] = useState<ProductType[] | null>(null)

  useEffect(() => {
    let cancelled = false

    ProductsService.getProducts()
      .then((products) => {
        if (cancelled) return
        const visible = products.filter((product) => !product.hidden)
        setShelves(
          productTypes.filter((shelf) => visible.some((item) => belongsToShelf(item, shelf))),
        )
      })
      .catch(() => {
        if (!cancelled) setShelves(productTypes)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section id="catalogo" className="scroll-mt-24 bg-canvas py-20 lg:py-28">
      <Container>
        <SectionHead title={t('title')} lead={t('lead')} className="text-brand" />

        <div className="mt-12 grid auto-rows-fr grid-flow-dense grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {(shelves ?? []).map((type, index) => (
            <CategoryTile key={type.id} type={type} priority={index < 4} />
          ))}
        </div>
      </Container>
    </section>
  )
}
