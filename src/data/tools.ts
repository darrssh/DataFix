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
  heading: string
  intro: string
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
    heading: 'CSV Cleaner Online',
    intro:
      'Open a CSV file in your browser, preview every row, trim whitespace, remove blank and duplicate rows, and download a cleaned CSV or Excel file - without uploading anything.',
    category: 'csv',
    description:
      'Trim whitespace, remove blank and duplicate rows, and export a cleaner CSV.',
    icon: Table2,
    popular: true,
    formats: 'CSV in · CSV or XLSX out',
  },
  {
    slug: 'excel-cleaner',
    href: '/excel-cleaner',
    name: 'Excel Cleaner',
    shortName: 'Excel Cleaner',
    heading: 'Excel Cleaner Online',
    intro:
      'Open an Excel workbook, choose a worksheet, preview the rows, trim whitespace, remove blank and duplicate rows, and download a clean XLSX or CSV - all locally in your browser.',
    category: 'excel',
    description:
      'Open any sheet, preview the data, trim whitespace and remove blank or duplicate rows.',
    icon: FileSpreadsheet,
    popular: true,
    formats: 'XLSX in · CSV or XLSX out',
  },
  {
    slug: 'remove-duplicates',
    href: '/remove-duplicates',
    name: 'Remove Duplicates',
    shortName: 'Remove Duplicates',
    heading: 'Remove Duplicate Rows Online',
    intro:
      'Find exact duplicate rows across CSV and Excel files, review every duplicate set with its row numbers, and download the cleaned data. The first occurrence is always kept.',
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
    heading: 'CSV Validator Online',
    intro:
      'Check a CSV file before importing it anywhere: validate headers, blank rows, whitespace, ragged rows and duplicates with a clear report, generated locally in your browser.',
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
    heading: 'CSV to Excel Converter Online',
    intro:
      'Convert a CSV file to a genuine Excel workbook in your browser. Preview the parsed rows and headers first, then download a clean .xlsx file that opens in Excel, Sheets or LibreOffice.',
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
    heading: 'Compare CSV Files Online',
    intro:
      'Load two CSV files and see exactly which rows were added, removed or left unchanged. Review the differences in your browser and download a report - neither file is uploaded.',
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
    heading: 'WooCommerce to Shopify Converter',
    intro:
      'Convert a WooCommerce product export into a Shopify-ready product CSV in your browser, mapping titles, SKUs, prices, stock and images. Variable-product rows are reported, never silently dropped.',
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
    heading: 'Excel to CSV Converter Online',
    intro:
      'Convert one worksheet from XLSX to a clean CSV file in your browser: preview the displayed values first, then download a UTF-8 CSV. No Excel installation and no upload needed.',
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
