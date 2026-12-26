import productCutouts from './productCutouts.json'
import { getLocalProductImage } from './productImages'
import type { Product } from '../types/product'

const approvedCutouts = new Set(productCutouts)
const productImagePrefix = '/images/products/'

export function getProductPhoto(product: Product) {
  const original = product.image || getLocalProductImage(product.category, product.name)
  let cutout = ''
  if (original.startsWith(productImagePrefix)) {
    try {
      const relative = decodeURIComponent(original.slice(productImagePrefix.length))
      if (approvedCutouts.has(relative)) {
        cutout = '/images/product-cutouts/' + relative.split('/').map(encodeURIComponent).join('/') + '.png'
      }
    } catch {
      // Keep the original URL if it contains invalid escape sequences.
    }
  }
  return { original, cutout }
}
