import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, MapPin } from 'lucide-react'
import WorkshopLocationSection from '@/components/WorkshopLocationSection'
import {
  LOCATION_PAGES,
  SEO_KEYWORDS,
  SITE_CONFIG,
  buildBreadcrumbJsonLd,
} from '@/lib/seo'

export const metadata: Metadata = {
  title: 'Phone & Gadget Repair Locations | Mokola, Ibadan, Lagos & Nigeria',
  description:
    'Visit FaroukTechWorld’s flagship walk-in workshop in Mokola, Ibadan — serving Bodija, UI, Ring Road, Akobo, Challenge & Dugbe — or use insured express waybill repair from Lagos and all 36 states in Nigeria.',
  keywords: [
    ...SEO_KEYWORDS.mokolaIbadan,
    ...SEO_KEYWORDS.lagosNigeria,
    'phone repairs near me',
    'gadget repair near me',
  ],
  alternates: { canonical: '/locations' },
  openGraph: {
    title: 'Phone & Gadget Repair Locations | FaroukTechWorld',
    description:
      'Flagship walk-in repair lab in Mokola, Ibadan plus express insured courier repair for Lagos and nationwide Nigeria.',
    url: `${SITE_CONFIG.url}/locations`,
    images: [{ url: SITE_CONFIG.ogImage, width: 1200, height: 900 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Phone & Gadget Repair Locations | FaroukTechWorld',
    description:
      'Mokola, Ibadan walk-in workshop and insured express waybill repair across Lagos & Nigeria.',
    images: [SITE_CONFIG.ogImage],
  },
}

const BREADCRUMB_JSONLD = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Locations', path: '/locations' },
])

export default function LocationsPage() {
  return (
    <div className="bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSONLD) }}
      />

      <section className="py-16 sm:py-20 border-b border-rule">
        <div className="ftw-container space-y-5">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-muted flex items-center gap-2">
            <Link href="/" className="hover:text-ink transition-colors duration-150">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink">Locations</span>
          </nav>

          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-ink max-w-[18ch]">
            Phone &amp; gadget repair across Ibadan, Mokola, Lagos &amp; Nigeria.
          </h1>
          <p className="text-base sm:text-lg text-ink-2 max-w-[64ch] leading-relaxed">
            Walk into our flagship workshop at Anjola House, beside Gastab Filling Station, Iyana Sele, Mokola, Ibadan — or send your phone, tablet, or gadget from Lagos and anywhere in Nigeria via insured express waybill with free diagnostic video proof and live online ticket tracking.
          </p>
        </div>
      </section>

      <section className="py-16 sm:py-20 bg-paper">
        <div className="ftw-container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {LOCATION_PAGES.map((loc) => (
              <Link
                key={loc.slug}
                href={`/locations/${loc.slug}`}
                className="group rounded-[var(--radius-lg)] border border-rule bg-paper-2 p-7 sm:p-8 flex flex-col justify-between gap-6 hover:border-ink hover:bg-paper transition-colors duration-150"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-paper px-3 py-1 text-xs font-semibold text-ink-2">
                      <MapPin className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
                      {loc.badge}
                    </span>
                    <ArrowUpRight
                      className="w-5 h-5 text-ink-muted group-hover:text-accent shrink-0 transition-colors duration-150"
                      aria-hidden="true"
                    />
                  </div>

                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-ink group-hover:text-accent transition-colors duration-150">
                      {loc.name}
                    </h2>
                    <p className="text-sm font-medium text-ink-muted mt-1">{loc.serviceMode}</p>
                  </div>

                  <p className="text-[15px] text-ink-2 leading-relaxed">{loc.lead}</p>
                </div>

                <div className="space-y-4 pt-4 border-t border-rule">
                  <p className="text-sm text-ink-muted">
                    <span className="font-semibold text-ink">Turnaround:</span> {loc.turnaround}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {loc.areasCovered.slice(0, 6).map((area) => (
                      <span
                        key={area}
                        className="rounded-full border border-rule bg-paper px-2.5 py-0.5 text-xs text-ink-2"
                      >
                        {area}
                      </span>
                    ))}
                    {loc.areasCovered.length > 6 && (
                      <span className="px-2 py-0.5 text-xs text-ink-muted">
                        +{loc.areasCovered.length - 6} more
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <WorkshopLocationSection />
    </div>
  )
}
