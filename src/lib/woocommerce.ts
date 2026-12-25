import type { SpreadsheetDataset } from '../types/spreadsheet'
import { slugify } from './utils'

export const SHOPIFY_PRODUCT_HEADERS = [
  'Handle',
  'Title',
  'Body (HTML)',
  'Vendor',
  'Product Category',
  'Type',
  'Tags',
  'Published',
  'Option1 Name',
  'Option1 Value',
  'Variant SKU',
  'Variant Grams',
  'Variant Inventory Tracker',
  'Variant Inventory Qty',
  'Variant Inventory Policy',
  'Variant Fulfillment Service',
  'Variant Price',
  'Variant Compare At Price',
  'Variant Requires Shipping',
  'Variant Taxable',
  'Variant Barcode',
  'Image Src',
  'Image Position',
  'Image Alt Text',
  'Gift Card',
  'SEO Title',
  'SEO Description',
  'Status',
] as const

export interface ShopifyRow {
  handle: string
  title: string
  body: string
  sku: string
  price: string
  compareAtPrice: string
  stock: string
  status: 'active' | 'draft'
  image: string
}

export interface SkippedRow {
  rowIndex: number
  name: string
  reason: string
}

export interface ShopifyConversionResult {
  headers: string[]
  rows: string[][]
  products: ShopifyRow[]
  skippedRows: SkippedRow[]
  warnings: string[]
  sourceRows: number
}

function findColumn(
  dataset: SpreadsheetDataset,
  aliases: string[],
): number | undefined {
  const normalizedAliases = aliases.map((alias) =>
    alias.toLowerCase().trim(),
  )
  const index = dataset.columns.findIndex((column) => {
    const candidates = [column.sourceLabel, column.label].map((value) =>
      value.toLowerCase().trim(),
    )
    return candidates.some((candidate) =>
      normalizedAliases.includes(candidate),
    )
  })
  return index >= 0 ? index : undefined
}

function cell(
  dataset: SpreadsheetDataset,
  rowIndex: number,
  columnIndex: number | undefined,
): string {
  if (columnIndex === undefined) return ''
  return String(dataset.rows[rowIndex]?.values[columnIndex] ?? '').trim()
}

export function convertWooCommerceToShopify(
  dataset: SpreadsheetDataset,
): ShopifyConversionResult {
  const nameColumn = findColumn(dataset, ['name', 'product name'])
  const skuColumn = findColumn(dataset, ['sku'])
  const typeColumn = findColumn(dataset, ['type'])
  const publishedColumn = findColumn(dataset, ['published'])
  const descriptionColumn = findColumn(dataset, [
    'description',
    'full description',
  ])
  const shortDescriptionColumn = findColumn(dataset, [
    'short description',
  ])
  const regularPriceColumn = findColumn(dataset, [
    'regular price',
    'price',
  ])
  const salePriceColumn = findColumn(dataset, ['sale price'])
  const stockColumn = findColumn(dataset, ['stock', 'stock quantity'])
  const backordersColumn = findColumn(dataset, [
    'backorders allowed?',
    'backorders',
  ])
  const weightColumn = findColumn(dataset, ['weight (kg)', 'weight'])
  const tagsColumn = findColumn(dataset, ['tags'])
  const imagesColumn = findColumn(dataset, ['images', 'image'])
  const taxStatusColumn = findColumn(dataset, ['tax status'])

  if (nameColumn === undefined) {
    return {
      headers: [...SHOPIFY_PRODUCT_HEADERS],
      rows: [],
      products: [],
      skippedRows: [],
      warnings: [
        'The required “Name” column was not found. Use the standard WooCommerce product export format.',
      ],
      sourceRows: dataset.rows.length,
    }
  }

  const products: ShopifyRow[] = []
  const skippedRows: SkippedRow[] = []
  const resultRows: string[][] = []
  const usedHandles = new Set<string>()
  let variationCount = 0
  let missingNameCount = 0
  let extraImageCount = 0
  let salePriceCount = 0

  dataset.rows.forEach((_, rowIndex) => {
    const name = cell(dataset, rowIndex, nameColumn)
    const productType = cell(dataset, rowIndex, typeColumn).toLowerCase()

    if (productType === 'variation' || productType === 'variable') {
      variationCount += 1
      return
    }

    if (!name) {
      missingNameCount += 1
      skippedRows.push({
        rowIndex,
        name: '',
        reason: 'Missing product name',
      })
      return
    }

    const sku = cell(dataset, rowIndex, skuColumn)
    const baseHandle =
      slugify(name) || slugify(sku) || `product-${rowIndex + 1}`
    let handle = baseHandle
    let suffix = 2
    while (usedHandles.has(handle)) {
      handle = `${baseHandle}-${suffix}`
      suffix += 1
    }
    usedHandles.add(handle)

    const regularPrice = cell(dataset, rowIndex, regularPriceColumn)
    const salePrice = cell(dataset, rowIndex, salePriceColumn)
    const price = salePrice || regularPrice
    const compareAtPrice = salePrice && regularPrice ? regularPrice : ''
    if (compareAtPrice) salePriceCount += 1

    const stock = cell(dataset, rowIndex, stockColumn)
    const backorders = cell(dataset, rowIndex, backordersColumn).toLowerCase()
    const weightKg = Number.parseFloat(
      cell(dataset, rowIndex, weightColumn),
    )
    const weightGrams = Number.isFinite(weightKg)
      ? String(Math.round(weightKg * 1000))
      : ''

    const imageList = cell(dataset, rowIndex, imagesColumn)
      .split(',')
      .map((url) => url.trim())
      .filter(Boolean)
    if (imageList.length > 1) extraImageCount += 1
    const image = imageList[0] ?? ''

    const published = cell(dataset, rowIndex, publishedColumn)
    const isPublished = published === '1' || published.toLowerCase() === 'true'
    const taxStatus = cell(dataset, rowIndex, taxStatusColumn).toLowerCase()

    const body =
      cell(dataset, rowIndex, descriptionColumn) ||
      cell(dataset, rowIndex, shortDescriptionColumn)

    const product: ShopifyRow = {
      handle,
      title: name,
      body,
      sku,
      price,
      compareAtPrice,
      stock,
      status: isPublished ? 'active' : 'draft',
      image,
    }
    products.push(product)

    const row = [
      product.handle,
      product.title,
      product.body,
      '',
      '',
      '',
      cell(dataset, rowIndex, tagsColumn),
      isPublished ? 'TRUE' : 'FALSE',
      'Title',
      'Default Title',
      product.sku,
      weightGrams,
      product.stock !== '' ? 'shopify' : '',
      product.stock,
      backorders === '0' || backorders === '' ? 'deny' : 'continue',
      'manual',
      product.price,
      product.compareAtPrice,
      'TRUE',
      taxStatus === 'none' ? 'FALSE' : 'TRUE',
      '',
      product.image,
      product.image ? '1' : '',
      product.image ? product.title : '',
      'FALSE',
      product.title,
      cell(dataset, rowIndex, shortDescriptionColumn),
      product.status,
    ]

    resultRows.push(row)
  })

  const warnings: string[] = []
  if (variationCount > 0) {
    warnings.push(
      `${variationCount} variable or variation ${
        variationCount === 1 ? 'row was' : 'rows were'
      } skipped. This Phase 1 converter supports simple products; variant products need manual mapping in Shopify.`,
    )
  }
  if (missingNameCount > 0) {
    warnings.push(
      `${missingNameCount} ${
        missingNameCount === 1 ? 'row was' : 'rows were'
      } skipped because the product name was empty.`,
    )
  }
  if (extraImageCount > 0) {
    warnings.push(
      `${extraImageCount} ${
        extraImageCount === 1 ? 'product has' : 'products have'
      } multiple images. Shopify’s standard CSV imports one image column, so the first image was used.`,
    )
  }
  if (salePriceCount > 0) {
    warnings.push(
      `${salePriceCount} sale ${
        salePriceCount === 1 ? 'price was' : 'prices were'
      } mapped to Variant Price with the regular price kept as Compare At Price.`,
    )
  }
  if (products.length === 0 && warnings.length === 0) {
    warnings.push(
      'No simple products were found. Check that the CSV is a WooCommerce product export.',
    )
  }

  return {
    headers: [...SHOPIFY_PRODUCT_HEADERS],
    rows: resultRows,
    products,
    skippedRows,
    warnings,
    sourceRows: dataset.rows.length,
  }
}
