import { describe, expect, it } from 'vitest'
import { convertWooCommerceToShopify } from '../src/lib/woocommerce'
import { parseCsvText } from '../src/lib/spreadsheet'

describe('WooCommerce to Shopify conversion', () => {
  it('maps simple products and skips variable rows', () => {
    const csv = [
      'Type,SKU,Name,Published,Description,Short description,Sale price,Regular price,Stock,Weight (kg),Tags,Images',
      'simple,DSK-1,Standing Desk,1,<p>A desk</p>,A desk,399,499,12,18.5,"office,furniture","https://example.com/desk.jpg,https://example.com/desk-2.jpg"',
      'variable,CHR-1,Task Chair,1,Chair,Chair,149,199,6,7,"office",https://example.com/chair.jpg',
      'simple,CHR-2,Folding Chair,0,Chair,Chair,,79,3,4,"office",',
    ].join('\n')

    const dataset = parseCsvText(csv, 'woocommerce.csv', csv.length)
    const result = convertWooCommerceToShopify(dataset)

    expect(result.products).toHaveLength(2)
    expect(result.rows).toHaveLength(2)
    expect(result.products[0].title).toBe('Standing Desk')
    expect(result.products[0].price).toBe('399')
    expect(result.products[0].compareAtPrice).toBe('499')
    expect(result.products[0].status).toBe('active')
    expect(result.products[1].status).toBe('draft')
    expect(result.warnings.some((warning) => warning.includes('variable'))).toBe(
      true,
    )
    expect(result.warnings.some((warning) => warning.includes('multiple images'))).toBe(
      true,
    )

    const priceIndex = result.headers.indexOf('Variant Price')
    const compareIndex = result.headers.indexOf('Variant Compare At Price')
    const gramsIndex = result.headers.indexOf('Variant Grams')
    expect(result.rows[0][priceIndex]).toBe('399')
    expect(result.rows[0][compareIndex]).toBe('499')
    expect(result.rows[0][gramsIndex]).toBe('18500')
  })

  it('reports a missing required Name column', () => {
    const dataset = parseCsvText('SKU,Price\nA-1,10', 'wrong.csv', 30)
    const result = convertWooCommerceToShopify(dataset)

    expect(result.products).toHaveLength(0)
    expect(result.warnings[0]).toContain('Name')
  })
})
