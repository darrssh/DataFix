import { lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { PendingFileProvider } from './context/PendingFileContext'
import { HomePage } from './pages/HomePage'
import { BlogPage } from './pages/BlogPage'

const CsvCleanerPage = lazy(() =>
  import('./pages/CsvCleanerPage').then((module) => ({
    default: module.CsvCleanerPage,
  })),
)
const ExcelCleanerPage = lazy(() =>
  import('./pages/ExcelCleanerPage').then((module) => ({
    default: module.ExcelCleanerPage,
  })),
)
const ExcelToCsvPage = lazy(() =>
  import('./pages/ExcelToCsvPage').then((module) => ({
    default: module.ExcelToCsvPage,
  })),
)
const BlogPostPage = lazy(() =>
  import('./pages/BlogPostPage').then((module) => ({
    default: module.BlogPostPage,
  })),
)
const PricingPage = lazy(() =>
  import('./pages/PricingPage').then((module) => ({
    default: module.PricingPage,
  })),
)
const RemoveDuplicatesPage = lazy(() =>
  import('./pages/RemoveDuplicatesPage').then((module) => ({
    default: module.RemoveDuplicatesPage,
  })),
)
const CsvValidatorPage = lazy(() =>
  import('./pages/CsvValidatorPage').then((module) => ({
    default: module.CsvValidatorPage,
  })),
)
const CsvToExcelPage = lazy(() =>
  import('./pages/CsvToExcelPage').then((module) => ({
    default: module.CsvToExcelPage,
  })),
)
const CompareCsvPage = lazy(() =>
  import('./pages/CompareCsvPage').then((module) => ({
    default: module.CompareCsvPage,
  })),
)
const WooCommerceToShopifyPage = lazy(() =>
  import('./pages/WooCommerceToShopifyPage').then((module) => ({
    default: module.WooCommerceToShopifyPage,
  })),
)
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((module) => ({
    default: module.AboutPage,
  })),
)
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((module) => ({
    default: module.ContactPage,
  })),
)
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((module) => ({
    default: module.PrivacyPage,
  })),
)
const TermsPage = lazy(() =>
  import('./pages/TermsPage').then((module) => ({
    default: module.TermsPage,
  })),
)
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((module) => ({
    default: module.NotFoundPage,
  })),
)

export default function App() {
  return (
    <BrowserRouter>
      <PendingFileProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="csv-cleaner" element={<CsvCleanerPage />} />
            <Route path="excel-cleaner" element={<ExcelCleanerPage />} />
            <Route path="excel-to-csv" element={<ExcelToCsvPage />} />
            <Route
              path="remove-duplicates"
              element={<RemoveDuplicatesPage />}
            />
            <Route path="csv-validator" element={<CsvValidatorPage />} />
            <Route path="csv-to-excel" element={<CsvToExcelPage />} />
            <Route path="compare-csv-files" element={<CompareCsvPage />} />
            <Route
              path="woocommerce-to-shopify"
              element={<WooCommerceToShopifyPage />}
            />
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="privacy" element={<PrivacyPage />} />
            <Route path="terms" element={<TermsPage />} />
            <Route path="pricing" element={<PricingPage />} />
            <Route path="blog" element={<BlogPage />} />
            <Route path="blog/:slug" element={<BlogPostPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </PendingFileProvider>
    </BrowserRouter>
  )
}
