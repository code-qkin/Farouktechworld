/**
 * FaroukTechWorld SEO Utility
 * Dynamically handles document title, meta descriptions, OpenGraph, Twitter Cards,
 * canonical links, and Schema.org structured data.
 */

const SITE_URL = 'https://farouktechworld.com'
const DEFAULT_TITLE = 'FaroukTechWorld | Number One Phone Repair Shop in Ibadan & Quality Phone Parts'
const DEFAULT_DESCRIPTION = 'Number one phone repair shop in Ibadan. Fast iPhone screen replacements, Samsung battery swaps, software unlocking & OEM parts in Mokola with warranty.'
const DEFAULT_KEYWORDS = 'phone repairs in my area, phone repairs in ibadan, buy phone parts, Farouktechworld, phone repair shop, screen replacement ibadan, phone battery replacement ibadan, iPhone repair Ibadan, Samsung repair Ibadan, phone accessories'
const DEFAULT_IMAGE = `${SITE_URL}/logo.png`

function setMetaTag(attrName, attrVal, content) {
  let element = document.querySelector(`meta[${attrName}="${attrVal}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attrName, attrVal)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function setCanonicalUrl(url) {
  let link = document.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', url)
}

function setStructuredData(id, schemaJson) {
  let script = document.getElementById(id)
  if (!script) {
    script = document.createElement('script')
    script.id = id
    script.type = 'application/ld+json'
    document.head.appendChild(script)
  }
  script.textContent = JSON.stringify(schemaJson, null, 2)
}

function removeStructuredData(id) {
  const script = document.getElementById(id)
  if (script) script.remove()
}

export function updateRouteSEO(to) {
  const meta = to.meta || {}
  const isPrivate = meta.requiresAuth || ['admin', 'secretary', 'technician'].some(p => to.path.startsWith(`/${p}`))

  // 1. Title
  const title = meta.title || DEFAULT_TITLE
  document.title = title

  // 2. Meta description & keywords
  const description = meta.description || DEFAULT_DESCRIPTION
  const keywords = meta.keywords || DEFAULT_KEYWORDS
  setMetaTag('name', 'description', description)
  setMetaTag('name', 'keywords', keywords)

  // 3. Robots directive
  if (isPrivate) {
    setMetaTag('name', 'robots', 'noindex, nofollow')
  } else {
    setMetaTag('name', 'robots', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1')
  }

  // 4. Canonical URL
  const canonicalPath = meta.canonicalPath || to.path
  const fullCanonicalUrl = `${SITE_URL}${canonicalPath === '/' ? '' : canonicalPath}`
  setCanonicalUrl(fullCanonicalUrl)

  // 5. Open Graph / Facebook / WhatsApp
  setMetaTag('property', 'og:site_name', 'FaroukTechWorld')
  setMetaTag('property', 'og:type', meta.ogType || 'website')
  setMetaTag('property', 'og:title', meta.ogTitle || title)
  setMetaTag('property', 'og:description', meta.ogDescription || description)
  setMetaTag('property', 'og:url', fullCanonicalUrl)
  setMetaTag('property', 'og:image', meta.ogImage || DEFAULT_IMAGE)
  setMetaTag('property', 'og:locale', 'en_NG')

  // 6. Twitter / X Cards
  setMetaTag('name', 'twitter:card', 'summary_large_image')
  setMetaTag('name', 'twitter:title', meta.twitterTitle || title)
  setMetaTag('name', 'twitter:description', meta.twitterDescription || description)
  setMetaTag('name', 'twitter:image', meta.twitterImage || DEFAULT_IMAGE)

  // 7. Route-specific JSON-LD Breadcrumbs (for subpages)
  if (to.path !== '/' && !isPrivate && meta.breadcrumbName) {
    const breadcrumbSchema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      'itemListElement': [
        {
          '@type': 'ListItem',
          'position': 1,
          'name': 'Home',
          'item': SITE_URL
        },
        {
          '@type': 'ListItem',
          'position': 2,
          'name': meta.breadcrumbName,
          'item': fullCanonicalUrl
        }
      ]
    }
    setStructuredData('breadcrumb-schema', breadcrumbSchema)
  } else {
    removeStructuredData('breadcrumb-schema')
  }

  // 8. FAQ Schema for Home/FAQ
  if (to.path === '/' || to.name === 'home') {
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      'mainEntity': [
        {
          '@type': 'Question',
          'name': 'How long does a phone screen repair take at FaroukTechWorld Ibadan?',
          'acceptedAnswer': {
            '@type': 'Answer',
            'text': 'Most iPhone and Samsung screen replacements are completed within 45–60 minutes at our Ibadan workshop with free 30-minute diagnostics.'
          }
        },
        {
          '@type': 'Question',
          'name': 'Will I lose my data during phone repair?',
          'acceptedAnswer': {
            '@type': 'Answer',
            'text': 'In 99% of hardware repairs (screens, batteries, charging ports), your data stays 100% safe. We also recommend backing up beforehand.'
          }
        },
        {
          '@type': 'Question',
          'name': 'Do you offer a repair warranty in Ibadan?',
          'acceptedAnswer': {
            '@type': 'Answer',
            'text': 'Yes, FaroukTechWorld provides warranty protection on all certified replacement parts and repairs.'
          }
        },
        {
          '@type': 'Question',
          'name': 'Where is FaroukTechWorld located in Ibadan?',
          'acceptedAnswer': {
            '@type': 'Answer',
            'text': 'FaroukTechWorld is conveniently located at Mokola Hill / Tech Avenue, Ibadan, Oyo State, Nigeria, serving Bodija, Ring Road, Dugbe, UI, and all surrounding areas.'
          }
        }
      ]
    }
    setStructuredData('faq-schema', faqSchema)
  } else {
    removeStructuredData('faq-schema')
  }
}
