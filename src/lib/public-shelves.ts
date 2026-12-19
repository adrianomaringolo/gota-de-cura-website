import { productTypes } from '@/lib/product-types'
import { belongsToShelf } from '@/lib/products'
import type { ProductType } from '@/lib/types'
import { ProductsService } from '@/services/products'

/**
 * The shelves a visitor can actually browse: those holding at least one
 * product that isn't hidden. Meant for server code (shelf pages, sitemap).
 * If the catalogue can't be read, every shelf is kept — an outage must not
 * turn real pages into 404s or drop them from the sitemap.
 */
export async function getPublicShelves(): Promise<ProductType[]> {
  try {
    const visible = (await ProductsService.getProducts()).filter((item) => !item.hidden)
    return productTypes.filter((shelf) => visible.some((item) => belongsToShelf(item, shelf)))
  } catch {
    return productTypes
  }
}
