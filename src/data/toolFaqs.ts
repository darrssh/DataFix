export interface ToolFaq {
  question: string
  answer: string
}

export const toolFaqs: Record<string, ToolFaq[]> = {
  'csv-cleaner': [
    {
      question: 'Is my CSV file uploaded to a server?',
      answer:
        'No. The CSV Cleaner parses your file inside your browser tab and the download is generated locally. No file content is sent to DataFix or any third party.',
    },
    {
      question: 'What does "duplicate row" mean exactly?',
      answer:
        'A row is only treated as a duplicate when every column matches exactly, including spacing and capitalisation. Rows that merely look similar are kept.',
    },
    {
      question: 'Which CSV files are supported?',
      answer:
        'Comma, semicolon and tab delimited files up to 25 MB and 250,000 rows, in UTF-8 or UTF-16 with a BOM. Exports are UTF-8 with a BOM so they open correctly in Excel.',
    },
    {
      question: 'Can I trim whitespace and remove blank rows?',
      answer:
        'Yes. After opening a file, use the Quick clean actions above the preview to trim leading and trailing whitespace from headers and cells, and to remove completely blank rows. Everything applies to a working copy, and the original stays recoverable.',
    },
  ],
  'excel-cleaner': [
    {
      question: 'Can I clean just one worksheet from a workbook?',
      answer:
        'Yes. If an .xlsx workbook has several sheets, pick the worksheet you need in the selector above the preview and only that sheet is cleaned and exported.',
    },
    {
      question: 'Are formulas and formatting preserved?',
      answer:
        'DataFix exports the displayed cell values. Formulas are not recalculated, and styling, comments or merged-cell formatting are not carried into the export, so review the preview before downloading.',
    },
    {
      question: 'Can I export the cleaned sheet as CSV instead of XLSX?',
      answer:
        'Yes. After cleaning you can download the result as either an Excel (.xlsx) workbook or a CSV file.',
    },
    {
      question: 'Can I trim whitespace and remove blank rows?',
      answer:
        'Yes. Use the Quick clean actions above the preview to trim whitespace from headers and cells and to remove completely blank rows. Changes apply to a working copy; the original worksheet data stays recoverable.',
    },
  ],
  'excel-to-csv': [
    {
      question: 'How do I convert just one sheet to CSV?',
      answer:
        'Open your .xlsx file, choose the worksheet in the sheet selector, preview the rows, and download as CSV. Only the selected sheet is converted.',
    },
    {
      question: 'Will leading zeros and long numbers survive?',
      answer:
        'DataFix exports the displayed values exactly as parsed, so text such as 00123 stays 00123 in the CSV. Open the CSV in a text editor (not Excel) to verify, because spreadsheet apps may reformat numbers on import.',
    },
    {
      question: 'Is my Excel file uploaded anywhere?',
      answer:
        'No. Conversion happens locally in your browser with a Web Worker. The workbook never leaves your device.',
    },
  ],
  'remove-duplicates': [
    {
      question: 'Which copy of a duplicate row is kept?',
      answer:
        'The first occurrence. Every later exact copy is removed only after you review the duplicate sets and confirm.',
    },
    {
      question: 'What if rows differ by one cell?',
      answer:
        'They are not duplicates. DataFix only removes rows where every column matches exactly, so rows with different values, spacing or capitalisation are always kept.',
    },
    {
      question: 'Can I undo the removal?',
      answer:
        'Yes - during the session the original parsed file is kept untouched and cleaning applies to a working copy, so you can restore the original before downloading.',
    },
  ],
  'csv-validator': [
    {
      question: 'What does the validator check?',
      answer:
        'Headers (blank or duplicated names), blank rows, stray whitespace, ragged rows with missing or extra cells, and duplicate records - reported before you import anywhere.',
    },
    {
      question: 'Will validating fix my file?',
      answer:
        'The validator reports problems; the CSV Cleaner can then remove duplicates and blank rows, and you download a corrected working copy.',
    },
    {
      question: 'Is my CSV uploaded for validation?',
      answer:
        'No. Validation runs locally in your browser, which makes it safe for customer lists, order exports and other sensitive data.',
    },
  ],
  'csv-to-excel': [
    {
      question: 'What Excel format does the converter produce?',
      answer:
        'A genuine .xlsx workbook that opens in Microsoft Excel, Google Sheets and LibreOffice. Semantic note: the conversion uses the parsed cell values, not live formulas.',
    },
    {
      question: 'How are delimiters detected?',
      answer:
        'Automatic detection covers comma, semicolon and tab delimited files, including quoted fields and multi-line cells. You preview the parsed table before downloading.',
    },
    {
      question: 'Is there a file size limit?',
      answer:
        'Files up to 25 MB and 250,000 data rows are supported. For larger exports, split the file first.',
    },
  ],
  'compare-csv-files': [
    {
      question: 'How does the comparison classify rows?',
      answer:
        'Rows found only in the first file are reported as removed, rows only in the second as added, and everything else as unchanged. You can download the difference report.',
    },
    {
      question: 'Do both files need identical headers?',
      answer:
        'A trustworthy diff needs the same headers and column order from the same system. Almost every row looking different usually means the two exports used different report definitions.',
    },
    {
      question: 'Are my files uploaded for comparison?',
      answer:
        'No. Both files are parsed and compared locally in your browser - a privacy-safe option for customer and order data subject to GDPR-style handling.',
    },
  ],
  'woocommerce-to-shopify': [
    {
      question: 'Which products are converted?',
      answer:
        'Simple products are mapped to Shopify-ready columns (title, SKU, price, stock, images). Variable products and variations are reported as skipped in Phase 1 - never silently dropped.',
    },
    {
      question: 'What should I do with variable products?',
      answer:
        'Import the converted simple products first, then create each variable product in Shopify with its variants manually, using the original WooCommerce export as your reference.',
    },
    {
      question: 'Is my catalogue data private?',
      answer:
        'Yes. The conversion runs locally in your browser; your product export is never uploaded to a server.',
    },
  ],
}
