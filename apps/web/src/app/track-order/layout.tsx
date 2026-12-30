import type { Metadata } from 'next'
import { SITE_CONFIG, buildBreadcrumbJsonLd } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Track Phone & Gadget Repair Status Live',
  description:
    'Track your smartphone, tablet, or gadget repair live at FaroukTechWorld Ibadan. Enter your FTW ticket ID for real-time diagnostic progress, payment summary, and pickup or courier return readiness for Ibadan, Lagos & Nigeria.',
  keywords: [
    'track phone repair Ibadan',
    'track gadget repair status',
    'FaroukTechWorld ticket tracker',
    'mail-in phone repair tracking Nigeria',
  ],
  alternates: { canonical: '/track-order' },
  openGraph: {
    title: 'Track Phone & Gadget Repair Status Live | FaroukTechWorld',
    description:
      'Enter your FTW ticket ID for live workshop updates and pickup or return dispatch status.',
    url: `${SITE_CONFIG.url}/track-order`,
    images: [{ url: SITE_CONFIG.ogImage, width: 1200, height: 900 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Track Phone & Gadget Repair Status Live | FaroukTechWorld',
    description:
      'Check live progress for your walk-in or courier repair using your FTW ticket ID.',
    images: [SITE_CONFIG.ogImage],
  },
}

const BREADCRUMB_JSONLD = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Track Repair', path: '/track-order' },
])

export default function TrackOrderLayout({ children }: { children: React.ReactNode }) {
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
