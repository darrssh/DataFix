import {
  Columns3,
  FileCheck2,
  FileSpreadsheet,
  Files,
  RefreshCw,
  Rows3,
  ShoppingBag,
  Table2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type ToolCategory = 'csv' | 'excel' | 'migration'

export interface ToolDefinition {
  slug: string
  href: string
  name: string
  shortName: string
  category: ToolCategory
  description: string
  icon: LucideIcon
  popular?: boolean
  badge?: string
  formats: string
}

export const TOOL_CATEGORY_LABELS: Record<ToolCategory, string> = {
  csv: 'CSV tools',
  excel: 'Excel tools',
  migration: 'Migration tools',
}

export const tools: ToolDefinition[] = [
  {
    slug: 'csv-cleaner',
    href: '/csv-cleaner',
    name: 'CSV Cleaner',
    shortName: 'CSV Cleaner',
    category: 'csv',
    description:
      'Find duplicate records, review every change and export a cleaner CSV.',
    icon: Table2,
    popular: true,
    formats: 'CSV in · CSV or XLSX out',
  },
  {
    slug: 'excel-cleaner',
    href: '/excel-cleaner',
    name: 'Excel Cleaner',
    shortName: 'Excel Cleaner',
    category: 'excel',
    description:
      'Open any sheet, preview the data and remove duplicate rows cleanly.',
    icon: FileSpreadsheet,
    popular: true,
    formats: 'XLSX in · CSV or XLSX out',
  },
  {
    slug: 'remove-duplicates',
    href: '/remove-duplicates',
    name: 'Remove Duplicates',
    shortName: 'Remove Duplicates',
    category: 'csv',
    description:
      'Compare complete rows across CSV or Excel files and remove repeats.',
    icon: Rows3,
    popular: true,
    formats: 'CSV or XLSX',
  },
  {
    slug: 'csv-validator',
    href: '/csv-validator',
    name: 'CSV Validator',
    shortName: 'CSV Validator',
    category: 'csv',
    description:
      'Check headers, empty rows, whitespace and duplicates before importing.',
    icon: FileCheck2,
    formats: 'CSV in · validation report out',
  },
  {
    slug: 'csv-to-excel',
    href: '/csv-to-excel',
    name: 'CSV to Excel',
    shortName: 'CSV to Excel',
    category: 'csv',
    description:
      'Preview your CSV and download a clean, properly formatted XLSX file.',
    icon: Columns3,
    popular: true,
    formats: 'CSV in · XLSX out',
  },
  {
    slug: 'compare-csv-files',
    href: '/compare-csv-files',
    name: 'Compare CSV Files',
    shortName: 'Compare CSV',
    category: 'csv',
    description:
      'See which rows were added, removed or left unchanged between two files.',
    icon: Files,
    formats: '2 CSV files in · difference review',
  },
  {
    slug: 'woocommerce-to-shopify',
    href: '/woocommerce-to-shopify',
    name: 'WooCommerce to Shopify',
    shortName: 'WooCommerce → Shopify',
    category: 'migration',
    description:
      'Turn a WooCommerce product export into a Shopify-ready product CSV.',
    icon: ShoppingBag,
    badge: 'New',
    formats: 'WooCommerce CSV in · Shopify CSV out',
  },
  {
    slug: 'excel-to-csv',
    href: '/excel-to-csv',
    name: 'Excel to CSV',
    shortName: 'Excel to CSV',
    category: 'excel',
    description:
      'Choose a worksheet, clean duplicate rows and download it as CSV.',
    icon: RefreshCw,
    formats: 'XLSX in · CSV out',
  },
]

export const popularTools = tools.filter((tool) => tool.popular)

export const toolsByCategory: Record<ToolCategory, ToolDefinition[]> = {
  csv: tools.filter((tool) => tool.category === 'csv'),
  excel: tools.filter((tool) => tool.category === 'excel'),
  migration: tools.filter((tool) => tool.category === 'migration'),
}

export function getTool(slug: string): ToolDefinition {
  const tool = tools.find((item) => item.slug === slug)
  if (!tool) throw new Error(`Unknown tool: ${slug}`)
  return tool
}
