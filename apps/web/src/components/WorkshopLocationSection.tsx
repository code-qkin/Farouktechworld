import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { SITE_CONFIG, getWhatsAppUrl } from '@/lib/seo'

const WA_URL = getWhatsAppUrl(
  'Hello FaroukTechWorld, I want to book a phone or gadget repair at your Mokola, Ibadan workshop.'
)

const AREA_LINKS = [
  { href: '/locations/mokola-ibadan', label: 'Mokola, Ibadan' },
  { href: '/locations/ibadan', label: 'All Ibadan' },
  { href: '/locations/lagos', label: 'Lagos (Express Courier)' },
  { href: '/locations/nigeria', label: 'Nationwide Nigeria' },
  { href: '/locations', label: 'All locations' },
]

export default function WorkshopLocationSection() {
  return (
    <section className="py-20 sm:py-24 bg-paper-2 border-t border-rule text-ink">
      <div className="ftw-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between gap-8">
          <div className="space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.1] text-ink max-w-[14ch]">
              Visit our Mokola workshop.
            </h2>
            <p className="text-[15px] text-ink-2">
              Walk in today or send your phone or gadget via express courier from Lagos and across Nigeria.
            </p>
          </div>

          <dl className="divide-y divide-rule border-y border-rule text-[15px]">
            <div className="py-4">
              <dt className="font-semibold text-ink">Address</dt>
              <dd className="text-ink-2 mt-1">
                {SITE_CONFIG.address.streetAddress}, {SITE_CONFIG.address.addressLocality}
              </dd>
            </div>
            <div className="py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <dt className="font-semibold text-ink">Phone and WhatsApp</dt>
                <dd className="mt-1">
                  <a
                    href={`tel:${SITE_CONFIG.phone}`}
                    className="text-accent font-semibold hover:text-accent-hover underline underline-offset-4 transition-colors duration-150 tabular-nums"
                  >
                    {SITE_CONFIG.phoneDisplay}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-ink">Opening hours</dt>
                <dd className="text-ink-2 mt-1">{SITE_CONFIG.hours}</dd>
              </div>
            </div>
            <div className="py-4">
              <dt className="font-semibold text-ink">Areas we serve</dt>
              <dd className="mt-2 flex flex-wrap gap-2">
                {AREA_LINKS.map((area) => (
                  <Link
                    key={area.href}
                    href={area.href}
                    className="inline-flex items-center min-h-[32px] px-3 py-1 rounded-full border border-rule bg-paper text-xs font-medium text-ink-2 hover:text-accent hover:border-accent transition-colors duration-150"
                  >
                    {area.label}
                  </Link>
                ))}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3">
            <a
              href={WA_URL}
              target="_blank"
              rel="noreferrer"
              className="ftw-btn-field"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
            <a
              href={SITE_CONFIG.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="ftw-btn-secondary"
            >
              Open in Google Maps
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 relative z-0 isolate rounded-[var(--radius-lg)] overflow-hidden border border-rule min-h-[380px] bg-paper">
          <iframe
            title="FaroukTechWorld Anjola House Iyana Sele Mokola Ibadan Map"
            width="100%"
            height="100%"
            loading="lazy"
            className="w-full h-full min-h-[380px] border-0 block"
            src="https://maps.google.com/maps?q=Gastab+Filling+Station+Iyana+Sele+Mokola+Ibadan&t=&z=16&ie=UTF8&iwloc=&output=embed"
          />
        </div>
      </div>
    </section>
  )
}
