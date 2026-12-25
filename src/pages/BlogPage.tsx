import { Link } from 'react-router-dom'
import { blogPosts } from '../data/blogPosts'
import { usePageMeta } from '../lib/usePageMeta'

export function BlogPage() {
  usePageMeta(
    'Blog \u2014 CSV & Excel Tips, Guides and Tutorials',
    'The DataFix blog: practical guides for cleaning CSV files, removing duplicate rows, comparing spreadsheets and migrating WooCommerce products to Shopify.',
  )

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold text-slate-900">Blog</h1>
      <div className="space-y-8">
        {blogPosts.map((post) => (
          <article key={post.slug}>
            <h2 className="mb-2 text-xl font-semibold text-slate-900">
              <Link to={`/blog/${post.slug}`} className="underline">
                {post.title}
              </Link>
            </h2>
            <p className="text-slate-600">{post.excerpt}</p>
            <p className="mt-1 text-sm text-slate-500">
              <time dateTime={post.date}>{post.date}</time>
            </p>
            <hr className="my-4 border-slate-200" />
          </article>
        ))}
      </div>
    </div>
  )
}
