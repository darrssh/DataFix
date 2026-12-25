import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import * as XLSX from 'xlsx'

const samplesDir = join(process.cwd(), 'samples')
mkdirSync(samplesDir, { recursive: true })

const customers = `Customer ID,Name,Email,Company,Country,Notes
C-1001,Ada Lovelace,ada@example.com,Analytical Engines,UK,Priority customer
C-1002,Grace Hopper,grace@example.com,US Navy,US,
C-1003,Alan Turing,alan@example.com,Bletchley Park,UK,
C-1004,Katherine Johnson,katherine@example.com,NASA,US,Mathematics
C-1002,Grace Hopper,grace@example.com,US Navy,US,
C-1005,Linus Torvalds,linus@example.com,Linux Foundation,FI,
C-1001,Ada Lovelace,ada@example.com,Analytical Engines,UK,Priority customer
C-1006,Radia Perlman,radia@example.com,Dell EMC,US,
C-1007,Margaret Hamilton,margaret@example.com,MIT,US,Apollo
C-1003,Alan Turing,alan@example.com,Bletchley Park,UK,
C-1008,Barbara Liskov,barbara@example.com,MIT,US,
C-1001,Ada Lovelace,ada@example.com,Analytical Engines,UK,Priority customer
`
writeFileSync(join(samplesDir, 'customers.csv'), customers, 'utf8')

const before = `Order ID,Customer,Email,Total,Status
ORD-1001,Ada Lovelace,ada@example.com,149.00,Paid
ORD-1002,Grace Hopper,grace@example.com,89.50,Paid
ORD-1003,Alan Turing,alan@example.com,220.00,Pending
ORD-1004,Katherine Johnson,katherine@example.com,45.00,Paid
`
const after = `Order ID,Customer,Email,Total,Status
ORD-1001,Ada Lovelace,ada@example.com,149.00,Paid
ORD-1002,Grace Hopper,grace@example.com,89.50,Paid
ORD-1003,Alan Turing,alan@example.com,220.00,Paid
ORD-1005,Linus Torvalds,linus@example.com,64.00,Paid
`
writeFileSync(join(samplesDir, 'orders-before.csv'), before, 'utf8')
writeFileSync(join(samplesDir, 'orders-after.csv'), after, 'utf8')

const woocommerce = `ID,Type,SKU,Name,Published,Description,Short description,Sale price,Regular price,Stock,Weight (kg),Tags,Images
101,simple,DSK-1,Standing Desk,1,"<p>A solid oak standing desk.</p>","Oak standing desk",399,499,12,18.5,"office,furniture","https://example.com/desk.jpg,https://example.com/desk-2.jpg"
102,simple,CHR-1,Ergonomic Chair,1,"<p>Supportive daily chair.</p>","Daily office chair",249,329,6,11,"office,furniture",https://example.com/chair.jpg
103,variable,CHR-2,Task Chair,1,"<p>Chair with selectable finishes.</p>","Configurable chair",149,199,4,9,office,https://example.com/task-chair.jpg
104,simple,DSK-2,Folding Desk,0,"<p>Compact folding desk.</p>","Small-space desk",,129,3,7.5,office,
`
writeFileSync(
  join(samplesDir, 'woocommerce-products.csv'),
  woocommerce,
  'utf8',
)

const workbook = XLSX.utils.book_new()

const ordersSheet = XLSX.utils.aoa_to_sheet([
  ['Order ID', 'Customer', 'Country', 'Total', 'Status'],
  ['ORD-2001', 'Ada Lovelace', 'UK', 149, 'Paid'],
  ['ORD-2002', 'Grace Hopper', 'US', 89.5, 'Paid'],
  ['ORD-2003', 'Alan Turing', 'UK', 220, 'Pending'],
  ['ORD-2002', 'Grace Hopper', 'US', 89.5, 'Paid'],
  ['ORD-2004', 'Katherine Johnson', 'US', 45, 'Paid'],
  ['ORD-2001', 'Ada Lovelace', 'UK', 149, 'Paid'],
])
ordersSheet['!cols'] = [
  { wch: 12 },
  { wch: 22 },
  { wch: 10 },
  { wch: 10 },
  { wch: 12 },
]
XLSX.utils.book_append_sheet(workbook, ordersSheet, 'Orders')

const lookupSheet = XLSX.utils.aoa_to_sheet([
  ['Country Code', 'Country Name', 'Region'],
  ['UK', 'United Kingdom', 'Europe'],
  ['US', 'United States', 'North America'],
  ['FI', 'Finland', 'Europe'],
])
XLSX.utils.book_append_sheet(workbook, lookupSheet, 'Lookup')

const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })
writeFileSync(join(samplesDir, 'orders.xlsx'), buffer)

console.log(`Sample files written to ${samplesDir}`)
