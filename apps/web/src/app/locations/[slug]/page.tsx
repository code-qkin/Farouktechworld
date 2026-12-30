import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowUpRight, CheckCircle2, MapPin, MessageCircle, Plus } from 'lucide-react'
import {
  LOCATION_PAGES,
  SITE_CONFIG,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildLocationServiceJsonLd,
  getLocationBySlug,
  getWhatsAppUrl,
} from '@/lib/seo'

export const dynamicParams = false

export function generateStaticParams() {
  return LOCATION_PAGES.map((loc) => ({ slug: loc.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const loc = getLocationBySlug(slug)
  if (!loc) return {}

  return {
    title: loc.metaTitle,
    description: loc.metaDescription,
    keywords: loc.keywords,
    alternates: { canonical: `/locations/${loc.slug}` },
    openGraph: {
      type: 'website',
      locale: 'en_NG',
      url: `${SITE_CONFIG.url}/locations/${loc.slug}`,
      siteName: SITE_CONFIG.shortName,
      title: loc.metaTitle,
      description: loc.metaDescription,
      images: [
        {
          url: SITE_CONFIG.ogImage,
          width: 1200,
          height: 900,
          alt: loc.h1,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: loc.metaTitle,
      description: loc.metaDescription,
      images: [SITE_CONFIG.ogImage],
    },
  }
}

const CORE_REPAIRS = [
  { name: 'OLED & Incell Screen Replacement', href: '/services#screen' },
  { name: 'OEM Battery & Charging Port Repair', href: '/services#battery' },
  { name: 'Camera, Lens Glass & Face ID Fix', href: '/services#camera' },
  { name: 'Back Glass & Housing Replacement', href: '/services#body' },
  { name: 'Audio, Earpiece & Mic Repair', href: '/services#audio' },
  { name: 'Software Flashing & Recovery', href: '/services#software' },
]

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const loc = getLocationBySlug(slug)
  if (!loc) notFound()

  const otherLocations = LOCATION_PAGES.filter((l) => l.slug !== loc.slug)
  const waUrl = getWhatsAppUrl(
    `Hello FaroukTechWorld, I need a phone or gadget repair from ${loc.name}.`
  )

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Locations', path: '/locations' },
    { name: loc.name, path: `/locations/${loc.slug}` },
  ])
  const serviceJsonLd = buildLocationServiceJsonLd(loc)
  const faqJsonLd = buildFaqJsonLd(loc.faqs)

  const pageGraphJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbJsonLd.itemListElement,
      },
      serviceJsonLd,
      {
        '@type': 'FAQPage',
        mainEntity: faqJsonLd.mainEntity,
      },
    ],
  }

  return (
    <div className="bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageGraphJsonLd) }}
      />

      {/* Hero */}
      <section className="py-14 sm:py-20 border-b border-rule">
        <div className="ftw-container space-y-6">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-muted flex flex-wrap items-center gap-2">
            <Link href="/" className="hover:text-ink transition-colors duration-150">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/locations" className="hover:text-ink transition-colors duration-150">
              Locations
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{loc.name}</span>
          </nav>

          <div className="inline-flex items-center gap-2 rounded-full border border-rule bg-paper-2 px-3.5 py-1.5 text-xs font-semibold text-ink-2">
            <MapPin className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
            <span>{loc.badge}</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-ink max-w-[18ch]">
            {loc.h1}
          </h1>

          <p className="text-base sm:text-lg text-ink-2 max-w-[62ch] leading-relaxed">
            {loc.lead}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href="/quote" className="ftw-btn-primary">
              Book a repair
            </Link>
            <a href={waUrl} target="_blank" rel="noreferrer" className="ftw-btn-field">
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
            <Link href="/pricing" className="ftw-btn-secondary">
              View repair prices
            </Link>
            <Link
              href="/track-order"
              className="text-[15px] font-semibold text-accent underline underline-offset-4 hover:text-accent-hover transition-colors duration-150 px-2 min-h-[44px] inline-flex items-center"
            >
              Track repair
            </Link>
          </div>
        </div>
      </section>

      {/* GEO Direct-Answer Summary & Key Facts */}
      <section className="py-12 sm:py-16 bg-paper-2 border-b border-rule">
        <div className="ftw-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">
              At a glance
            </h2>
            <p className="text-[15px] sm:text-base text-ink-2 leading-[1.7] max-w-[66ch]">
              {loc.directAnswer}
            </p>
          </div>

          <dl className="lg:col-span-5 rounded-[var(--radius-lg)] border border-rule bg-paper divide-y divide-rule text-sm">
            <div className="p-4 flex justify-between gap-4">
              <dt className="text-ink-muted shrink-0">Service mode</dt>
              <dd className="font-semibold text-ink text-right">{loc.serviceMode}</dd>
            </div>
            <div className="p-4 flex justify-between gap-4">
              <dt className="text-ink-muted shrink-0">Turnaround</dt>
              <dd className="font-semibold text-ink text-right">{loc.turnaround}</dd>
            </div>
            <div className="p-4 flex justify-between gap-4">
              <dt className="text-ink-muted shrink-0">Diagnostics</dt>
              <dd className="font-semibold text-ink text-right">₦0 (free 30-min check)</dd>
            </div>
            <div className="p-4 flex justify-between gap-4">
              <dt className="text-ink-muted shrink-0">Workshop lab</dt>
              <dd className="font-semibold text-ink text-right">Mokola, Ibadan ({SITE_CONFIG.phoneDisplay})</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Why choose + Areas covered */}
      <section className="py-16 sm:py-20 bg-paper border-b border-rule">
        <div className="ftw-container space-y-14">
          <div className="space-y-8">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-ink">
              Why customers in {loc.name} choose us
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 border-y border-rule">
              {loc.whyChoose.map((item, idx) => (
                <div
                  key={item.title}
                  className={`py-7 border-rule ${
                    idx < 2 ? 'border-b' : idx === 2 ? 'border-b md:border-b-0' : ''
                  } ${idx % 2 === 0 ? 'md:pr-8 md:border-r' : 'md:pl-8'}`}
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <h3 className="font-display text-xl font-bold text-ink">{item.title}</h3>
                      <p className="text-[15px] text-ink-2 mt-1.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-ink">
              Areas &amp; neighborhoods covered
            </h2>
            <div className="flex flex-wrap gap-2">
              {loc.areasCovered.map((area) => (
                <span
                  key={area}
                  className="inline-flex items-center min-h-[36px] px-3.5 py-1.5 rounded-full border border-rule bg-paper-2 text-sm font-medium text-ink"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 sm:py-20 bg-paper-2 border-b border-rule">
        <div className="ftw-container space-y-10">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-ink">
            How it works
          </h2>
          <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {loc.steps.map((step, idx) => (
              <li
                key={step.title}
                className="rounded-[var(--radius-lg)] border border-rule bg-paper p-6 sm:p-7 space-y-3"
              >
                <span className="font-mono text-sm font-medium text-accent tabular-nums">
                  0{idx + 1}
                </span>
                <h3 className="font-display text-xl font-bold text-ink">{step.title}</h3>
                <p className="text-[15px] text-ink-2 leading-relaxed">{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Supported Devices & Core Repairs */}
      <section className="py-16 sm:py-20 bg-paper border-b border-rule">
        <div className="ftw-container grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-ink">
              Supported phones &amp; gadgets
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {loc.supportedDevices.map((device) => (
                <li
                  key={device}
                  className="rounded-[var(--radius-md)] border border-rule bg-paper-2 px-4 py-3 text-sm font-medium text-ink"
                >
                  {device}
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-ink">
              Popular repair services
            </h2>
            <ul className="divide-y divide-rule border-y border-rule">
              {CORE_REPAIRS.map((repair) => (
                <li key={repair.name}>
                  <Link
                    href={repair.href}
                    className="py-3.5 flex items-center justify-between gap-4 text-[15px] font-medium text-ink hover:text-accent transition-colors duration-150 group"
                  >
                    <span>{repair.name}</span>
                    <ArrowUpRight
                      className="w-4 h-4 text-ink-muted group-hover:text-accent shrink-0 transition-colors duration-150"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="text-sm text-ink-2">
              Want exact prices for your model?{' '}
              <Link
                href="/pricing"
                className="font-semibold text-accent underline underline-offset-4 hover:text-accent-hover transition-colors duration-150"
              >
                Browse live repair pricing and OEM parts.
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* Location-specific FAQs (SSR <details>/<summary>) */}
      <section className="py-16 sm:py-20 bg-paper-2 border-b border-rule">
        <div className="ftw-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-3">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.1] text-ink">
              Questions from {loc.name} customers.
            </h2>
            <p className="text-[15px] text-ink-2 leading-relaxed">
              Need help right now?{' '}
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-accent underline underline-offset-4 hover:text-accent-hover transition-colors duration-150"
              >
                Ask our technicians on WhatsApp.
              </a>
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-rule border-y border-rule">
            {loc.faqs.map((faq, idx) => (
              <details key={faq.q} open={idx === 0} className="group py-5">
                <summary className="list-none cursor-pointer flex items-center justify-between gap-4 font-display text-lg font-bold text-ink hover:text-accent transition-colors duration-150">
                  <span>{faq.q}</span>
                  <span
                    aria-hidden="true"
                    className="w-8 h-8 rounded-full border border-rule flex items-center justify-center shrink-0 text-ink-2 group-open:bg-accent group-open:border-accent group-open:text-accent-ink group-open:rotate-45 transition-transform duration-200"
                  >
                    <Plus className="w-4 h-4" />
                  </span>
                </summary>
                <p className="pt-3 pr-8 text-[15px] sm:text-base text-ink-2 leading-relaxed max-w-[65ch]">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Other locations */}
      <section className="py-16 sm:py-20 bg-paper">
        <div className="ftw-container space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-ink">
              Other service areas
            </h2>
            <Link
              href="/locations"
              className="text-sm font-semibold text-accent underline underline-offset-4 hover:text-accent-hover transition-colors duration-150"
            >
              View all locations
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherLocations.map((other) => (
              <Link
                key={other.slug}
                href={`/locations/${other.slug}`}
                className="group rounded-[var(--radius-lg)] border border-rule bg-paper-2 p-6 space-y-2.5 hover:border-ink hover:bg-paper transition-colors duration-150"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-xl font-bold text-ink group-hover:text-accent transition-colors duration-150">
                    {other.name}
                  </h3>
                  <ArrowUpRight
                    className="w-4 h-4 text-ink-muted group-hover:text-accent shrink-0 mt-1 transition-colors duration-150"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-xs font-medium text-ink-muted">{other.serviceMode}</p>
                <p className="text-sm text-ink-2 line-clamp-2">{other.lead}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
