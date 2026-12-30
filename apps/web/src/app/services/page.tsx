import type { Metadata } from 'next'
import Link from 'next/link'
import ServicesCatalogClient from '@/components/ServicesCatalogClient'
import {
  SEO_KEYWORDS,
  SITE_CONFIG,
  SUPPORTED_DEVICES,
  buildBreadcrumbJsonLd,
} from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Phone & Gadget Repair Services in Ibadan, Mokola & Lagos Courier',
  description:
    'Certified phone repairs, gadget repairs, tablet fixes, flex bonding, Face ID repair, OEM repair parts, and phone accessories at FaroukTechWorld Mokola, Ibadan — plus express waybill repair for Lagos and Nigeria.',
  keywords: [
    ...SEO_KEYWORDS.core,
    ...SEO_KEYWORDS.brandsFaults,
    'phone repair Mokola Ibadan',
    'gadget repair Ibadan',
    'phone repair Lagos',
  ],
  alternates: { canonical: '/services' },
  openGraph: {
    title: 'Phone & Gadget Repair Services | FaroukTechWorld',
    description:
      'Same-day OLED screen swaps, OEM batteries, Face ID, charging ports, display flex bonding & gadget repairs in Mokola, Ibadan and via express courier from Lagos.',
    url: `${SITE_CONFIG.url}/services`,
    images: [{ url: SITE_CONFIG.ogImage, width: 1200, height: 900 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Phone & Gadget Repair Services | FaroukTechWorld',
    description:
      'OLED screens, batteries, flex bonding, Face ID & tablet repairs in Mokola, Ibadan & express Lagos courier.',
    images: [SITE_CONFIG.ogImage],
  },
}

const BREADCRUMB_JSONLD = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Services', path: '/services' },
])

export default function ServicesPage() {
  return (
    <div className="bg-paper text-ink py-14 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSONLD) }}
      />
      <div className="ftw-container space-y-16">
        <ServicesCatalogClient />

        <section
          aria-labelledby="supported-gadgets-heading"
          className="pt-12 border-t border-rule grid grid-cols-1 lg:grid-cols-12 gap-10"
        >
          <div className="lg:col-span-5 space-y-3">
            <h2
              id="supported-gadgets-heading"
              className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-ink"
            >
              Phones, tablets &amp; gadgets we repair
            </h2>
            <p className="text-[15px] text-ink-2 leading-relaxed">
              Every service runs in-house at our certified workshop at Anjola House, Iyana Sele, Mokola, Ibadan — with express waybill repair available for Lagos and nationwide Nigeria.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link
                href="/locations/mokola-ibadan"
                className="inline-flex items-center min-h-[36px] px-3.5 py-1.5 rounded-full border border-rule bg-paper-2 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors duration-150"
              >
                Mokola, Ibadan
              </Link>
              <Link
                href="/locations/ibadan"
                className="inline-flex items-center min-h-[36px] px-3.5 py-1.5 rounded-full border border-rule bg-paper-2 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors duration-150"
              >
                All Ibadan
              </Link>
              <Link
                href="/locations/lagos"
                className="inline-flex items-center min-h-[36px] px-3.5 py-1.5 rounded-full border border-rule bg-paper-2 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors duration-150"
              >
                Lagos Courier
              </Link>
              <Link
                href="/locations/nigeria"
                className="inline-flex items-center min-h-[36px] px-3.5 py-1.5 rounded-full border border-rule bg-paper-2 text-sm font-medium text-ink hover:border-accent hover:text-accent transition-colors duration-150"
              >
                Nationwide Nigeria
              </Link>
            </div>
          </div>

          <ul className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
            {SUPPORTED_DEVICES.map((device) => (
              <li
                key={device}
                className="rounded-[var(--radius-md)] border border-rule bg-paper-2 px-4 py-3 text-sm font-medium text-ink"
              >
                {device}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
