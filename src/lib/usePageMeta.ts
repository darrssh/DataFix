import { useEffect } from 'react'

export interface PageMetaOptions {
  robots?: string
  type?: string
}

const OG_IMAGE_ALT =
  'DataFix - free CSV and Excel cleaner tools that run locally in your browser'

function upsertMeta(
  attr: 'name' | 'property',
  key: string,
  content: string,
): HTMLMetaElement {
  let el = document.querySelector<HTMLMetaElement>(
    `meta[${attr}="${key}"]`,
  )
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
  return el
}

function upsertCanonical(href: string) {
  let el = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  )
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

function upsertPreconnect(url: string) {
  const exists = [...document.querySelectorAll('link[rel="preconnect"]')].some(
    (el) => (el as HTMLLinkElement).href === url,
  )
  if (exists) return
  const link = document.createElement('link')
  link.rel = 'preconnect'
  link.href = url
  if (url === 'https://fonts.gstatic.com') link.crossOrigin = ''
  document.head.appendChild(link)
}

export function usePageMeta(
  title: string,
  description: string,
  options?: PageMetaOptions,
) {
  const robots = options?.robots
  const type = options?.type
  useEffect(() => {
    const previousTitle = document.title
    const meta = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    )
    const previousDescription = meta?.content

    const finalTitle = title.includes('DataFix')
      ? title
      : `${title} \u00b7 DataFix`
    document.title = finalTitle

    if (meta) {
      meta.content = description
    } else {
      const created = document.createElement('meta')
      created.name = 'description'
      created.content = description
      document.head.appendChild(created)
    }

    const origin = window.location.origin
    const rawPath = window.location.pathname
    const path =
      rawPath.length > 1 && rawPath.endsWith('/')
        ? rawPath.slice(0, -1)
        : rawPath
    const url = origin + path
    const ogImage = `${origin}/og-image.png`

    upsertCanonical(url)
    upsertMeta(
      'name',
      'robots',
      robots ??
        'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    )
    upsertMeta('property', 'og:site_name', 'DataFix')
    upsertMeta('property', 'og:locale', 'en_US')
    upsertMeta('property', 'og:type', type ?? 'website')
    upsertMeta('property', 'og:title', finalTitle)
    upsertMeta('property', 'og:description', description)
    upsertMeta('property', 'og:url', url)
    upsertMeta('property', 'og:image', ogImage)
    upsertMeta('property', 'og:image:secure_url', ogImage)
    upsertMeta('property', 'og:image:type', 'image/png')
    upsertMeta('property', 'og:image:width', '1200')
    upsertMeta('property', 'og:image:height', '630')
    upsertMeta('property', 'og:image:alt', OG_IMAGE_ALT)
    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', finalTitle)
    upsertMeta('name', 'twitter:description', description)
    upsertMeta('name', 'twitter:image', ogImage)
    upsertMeta('name', 'twitter:image:alt', OG_IMAGE_ALT)

    upsertPreconnect('https://cdn.sheetjs.com')
    upsertPreconnect('https://fonts.googleapis.com')
    upsertPreconnect('https://fonts.gstatic.com')

    const existingScript = document.querySelector(
      'script[type="application/ld+json"][data-datafix]',
    )
    if (existingScript) {
      existingScript.remove()
    }
    const ldScript = document.createElement('script')
    ldScript.type = 'application/ld+json'
    ldScript.setAttribute('data-datafix', '')
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${origin}/#organization`,
          name: 'DataFix',
          url: `${origin}/`,
          logo: `${origin}/icon-512.png`,
          email: 'support@kannada.life',
        },
        {
          '@type': 'WebSite',
          '@id': `${origin}/#website`,
          name: 'DataFix',
          url: `${origin}/`,
          inLanguage: 'en',
          publisher: { '@id': `${origin}/#organization` },
        },
      ],
    })
    document.head.appendChild(ldScript)

    return () => {
      document.title = previousTitle
      if (meta && previousDescription !== undefined) {
        meta.content = previousDescription
      }
      ldScript.remove()
    }
  }, [title, description, robots, type])
}
