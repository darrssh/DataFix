import { Fragment } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ResponsiveAd } from '../components/ads/ResponsiveAd'
import { getBlogPost } from '../data/blogPosts'
import { usePageMeta } from '../lib/usePageMeta'
import { NotFoundPage } from './NotFoundPage'

export function BlogPostPage() {
  const { slug } = useParams()
  const post = getBlogPost(slug)

  usePageMeta(
    post ? post.title : 'Article Not Found',
    post
      ? post.description
      : 'The article you requested could not be found. Explore the DataFix blog instead.',
    post ? { type: 'article' } : undefined,
  )

  if (!post) {
    return <NotFoundPage />
  }

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
        <Link to="/" className="hover:text-blue-700">
          Home
        </Link>
        <span aria-hidden="true"> {'\u203a'} </span>
        <Link to="/blog" className="hover:text-blue-700">
          Blog
        </Link>
        <span aria-hidden="true"> {'\u203a'} </span>
        <span className="font-medium text-slate-700">{post.title}</span>
      </nav>

      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        {post.title}
      </h1>
      <p className="mt-3 text-sm text-slate-500">
        <time dateTime={post.date}>{post.date}</time>
      </p>

      <div className="mt-8 space-y-8">
        {post.sections.map((section, sectionIndex) => (
          <Fragment key={section.heading}>
            <section>
              <h2 className="text-xl font-semibold text-slate-900">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className="mt-3 leading-7 text-slate-700"
                >
                  {paragraph}
                </p>
              ))}
            </section>
            {sectionIndex === 0 ? (
              <ResponsiveAd placement="article" />
            ) : null}
          </Fragment>
        ))}
      </div>

      <ResponsiveAd placement="article" className="mt-10" />

      <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <p className="font-semibold text-slate-900">Try it now</p>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          This guide pairs with the free, browser-based{' '}
          <Link
            to={post.toolHref}
            className="font-medium text-blue-700 underline"
          >
            {post.toolLabel}
          </Link>
          . No upload, no account - your file never leaves your device.
        </p>
        <p className="mt-3 text-sm">
          <Link to="/blog" className="font-medium text-blue-700 underline">
            Browse all articles
          </Link>
        </p>
      </div>
    </article>
  )
}
