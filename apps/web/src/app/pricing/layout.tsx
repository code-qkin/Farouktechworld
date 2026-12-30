import type { Metadata } from 'next'
import { SITE_CONFIG, buildBreadcrumbJsonLd } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Phone & Gadget Repair Prices, OEM Parts & Accessories in Ibadan',
  description:
    'Transparent phone repair prices, gadget repair rates, OEM replacement parts, and quality phone accessories in Mokola, Ibadan for iPhone, Samsung, Tecno, Infinix & Android — available for walk-in and Lagos express courier customers.',
  keywords: [
    'phone repair prices Ibadan',
    'gadget repair prices Nigeria',
    'iPhone screen replacement price Ibadan',
    'Samsung repair cost Ibadan',
    'phone accessories Ibadan',
    'buy phone parts Ibadan',
    'phone repairs near me',
    'phone repair Lagos prices',
  ],
  alternates: { canonical: '/pricing' },
  openGraph: {
    title: 'Phone & Gadget Repair Prices & OEM Parts | FaroukTechWorld',
    description:
      'Live model-by-model repair prices, OEM parts & accessories at FaroukTechWorld Mokola, Ibadan. Transparent upfront quotes for Ibadan & Lagos courier repairs.',
    url: `${SITE_CONFIG.url}/pricing`,
    images: [{ url: SITE_CONFIG.ogImage, width: 1200, height: 900 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Phone & Gadget Repair Prices | FaroukTechWorld',
    description:
      'Model-by-model phone repair rates, OEM parts & accessories in Mokola, Ibadan.',
    images: [SITE_CONFIG.ogImage],
  },
}

const BREADCRUMB_JSONLD = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Pricing', path: '/pricing' },
])

export default function PricingLayout({ children }: { children: React.ReactNode }) {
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
