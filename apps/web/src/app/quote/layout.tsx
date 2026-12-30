import type { Metadata } from 'next'
import { SITE_CONFIG, buildBreadcrumbJsonLd } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Get a Phone & Gadget Repair Quote',
  description:
    'Get an instant transparent repair quote for iPhone, Samsung, Android, tablet, and gadget repairs from FaroukTechWorld. Walk in at Mokola, Ibadan or ship worldwide.',
  alternates: { canonical: '/quote' },
  openGraph: {
    title: 'Get a Phone & Gadget Repair Quote | FaroukTechWorld',
    description:
      'Choose your device model and needed repairs for a live workshop estimate before you visit or ship your device.',
    url: `${SITE_CONFIG.url}/quote`,
    images: [{ url: SITE_CONFIG.ogImage, width: 1200, height: 900 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Get a Phone & Gadget Repair Quote | FaroukTechWorld',
    description:
      'Instant transparent repair quotes for phones, tablets, and gadgets. Walk-in Mokola lab or mail-in worldwide.',
    images: [SITE_CONFIG.ogImage],
  },
}

const BREADCRUMB_JSONLD = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Get a Quote', path: '/quote' },
])

export default function QuoteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSONLD) }}
      />
      {children}
    </>
  )
}
