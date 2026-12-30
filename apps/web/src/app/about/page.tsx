import type { Metadata } from 'next'
import { CheckCircle2, MapPin, ShieldCheck, Users, Wrench, Zap } from 'lucide-react'
import WorkshopLocationSection from '@/components/WorkshopLocationSection'
import { SITE_CONFIG, buildBreadcrumbJsonLd } from '@/lib/seo'

export const metadata: Metadata = {
  title: 'About FaroukTechWorld — Phone & Gadget Repair Lab in Mokola, Ibadan',
  description:
    'Learn about FaroukTechWorld Limited at Anjola House, Iyana Sele, Mokola, Ibadan. 8+ years repairing phones, tablets, iPads, smartwatches & gadgets for walk-in Ibadan clients and express waybill customers from Lagos and across Nigeria.',
  keywords: [
    'about FaroukTechWorld',
    'phone repair shop Mokola Ibadan',
    'gadget repair lab Ibadan',
    'screen flex bonding and Face ID repair Nigeria',
    'mail-in repair Lagos to Ibadan',
  ],
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'About FaroukTechWorld — Phone & Gadget Repair Lab in Mokola, Ibadan',
    description:
      '8+ years experience, 10,000+ devices restored, 98% first-time fix rate, and OEM parts serving Ibadan, Lagos & Nigeria.',
    url: `${SITE_CONFIG.url}/about`,
    images: [{ url: SITE_CONFIG.ogImage, width: 1200, height: 900 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About FaroukTechWorld | Mokola, Ibadan',
    description:
      'Trusted phone, tablet & gadget repair workshop in Mokola, Ibadan serving Ibadan, Lagos & nationwide Nigeria.',
    images: [SITE_CONFIG.ogImage],
  },
}

const BREADCRUMB_JSONLD = buildBreadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'About', path: '/about' },
])

const CORE_VALUES = [
  {
    title: 'Fast turnaround',
    desc: 'Most repairs finished the same day, many within 30 to 60 minutes while you wait in our workshop.',
    icon: Zap,
  },
  {
    title: 'Genuine parts',
    desc: 'OEM-grade components and certified repair warranty protection on all installed parts.',
    icon: ShieldCheck,
  },
  {
    title: 'Honest pricing',
    desc: 'A clear quote upfront with zero hidden fees. You approve the exact cost before we turn a single screw.',
    icon: CheckCircle2,
  },
  {
    title: 'Customer first',
    desc: 'No jargon, no runaround. We explain what is wrong in plain language and let you decide the best path forward.',
    icon: Users,
  },
  {
    title: 'Skilled technicians',
    desc: 'From precision OLED flex bonding and Face ID repair to software recovery, our technicians handle delicate hardware work cleanly.',
    icon: Wrench,
  },
  {
    title: 'Accessible location',
    desc: 'Located at Anjola House, beside Gastab Filling Station, Iyana Sele, Mokola, Ibadan — with express waybill service for Lagos and nationwide customers.',
    icon: MapPin,
  },
]

export default function AboutPage() {
  return (
    <div className="bg-paper text-ink">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSONLD) }}
      />
      <section className="py-16 sm:py-20 border-b border-rule">
        <div className="ftw-container space-y-5">
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-ink max-w-[18ch]">
            The repair shop that respects your time.
          </h1>
          <p className="text-base sm:text-lg text-ink-2 max-w-[62ch] leading-relaxed">
            FaroukTechWorld started with one promise: honest, fast phone and gadget repairs without the runaround. Today we repair smartphones, tablets, iPads, smartwatches, and everyday gadgets for walk-in customers across Ibadan and express waybill clients from Lagos and all over Nigeria.
          </p>

          <dl className="grid grid-cols-2 md:grid-cols-4 border-y border-rule mt-10">
            <div className="py-7 pr-6 border-b md:border-b-0 border-r border-rule">
              <dt className="text-sm text-ink-muted">Fixing devices</dt>
              <dd className="font-display text-3xl sm:text-4xl font-bold text-ink tabular-nums mt-1.5">
                8+ yrs
              </dd>
            </div>
            <div className="py-7 pl-6 md:px-6 border-b md:border-b-0 md:border-r border-rule">
              <dt className="text-sm text-ink-muted">Happy customers</dt>
              <dd className="font-display text-3xl sm:text-4xl font-bold text-ink tabular-nums mt-1.5">
                10,000+
              </dd>
            </div>
            <div className="py-7 pr-6 md:px-6 border-r border-rule">
              <dt className="text-sm text-ink-muted">First-time fixes</dt>
              <dd className="font-display text-3xl sm:text-4xl font-bold text-ink tabular-nums mt-1.5">
                98%
              </dd>
            </div>
            <div className="py-7 pl-6">
              <dt className="text-sm text-ink-muted">Average rating</dt>
              <dd className="font-display text-3xl sm:text-4xl font-bold text-ink tabular-nums mt-1.5">
                4.9 / 5
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="py-16 sm:py-24 bg-paper-2 border-b border-rule">
        <div className="ftw-container grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10 lg:gap-14 items-center">
          <div className="space-y-4 max-w-[58ch]">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.08] text-ink">
              Built on trust. Run on speed.
            </h2>
            <p className="text-base text-ink-2 leading-[1.7]">
              At <strong className="text-ink font-semibold">FaroukTechWorld Limited</strong>, we are dedicated to providing dependable phone and gadget repair services. Our team of certified technicians delivers fast, reliable, and fairly priced solutions for smartphones, iPads, tablets, smartwatches, and accessories.
            </p>
            <p className="text-base text-ink-2 leading-[1.7]">
              Founded to help individuals and businesses stay connected, we keep the repair process straightforward and transparent. Whether you walk into our Mokola workshop or ship a device via express waybill from Lagos or another Nigerian state, we diagnose it clearly before we begin.
            </p>
          </div>

          <figure className="min-w-0">
            <div className="rounded-[var(--radius-lg)] overflow-hidden border border-rule bg-paper aspect-[4/3]">
              <img
                src="/images/aboutimg.jpeg"
                alt="FaroukTechWorld technician performing precision screen and component repair in Ibadan"
                width={1200}
                height={1600}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <figcaption className="mt-2.5 text-sm text-ink-muted">
              Precision display, flex bonding, and Face ID work under 4K magnification at our Mokola lab.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="py-16 sm:py-24 bg-paper border-b border-rule">
        <div className="ftw-container grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10 lg:gap-14 items-center">
          <figure className="min-w-0 order-2 md:order-1">
            <div className="rounded-[var(--radius-lg)] overflow-hidden border border-rule bg-paper-2 aspect-[4/3]">
              <img
                src="/images/aboutimg1.jpeg"
                alt="4K optical microscope and precision diagnostic equipment at FaroukTechWorld"
                width={1200}
                height={1600}
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="mt-2.5 text-sm text-ink-muted">
              Dedicated optical inspection and component repair station for iPhone, Samsung, Android, and tablet devices.
            </figcaption>
          </figure>

          <div className="space-y-4 max-w-[58ch] order-1 md:order-2">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.08] text-ink">
              Setting the standard for tech repair in Ibadan &amp; beyond.
            </h2>
            <p className="text-base text-ink-2 leading-[1.7]">
              Our mission is to use high-grade parts and accurate diagnostic equipment so every repair is done properly the first time.
            </p>
            <p className="text-base text-ink-2 leading-[1.7]">
              We build lasting relationships with clients through upfront transparent pricing, same-day turnarounds whenever possible, video test proof for mail-in Lagos and nationwide repairs, and clear warranty coverage on every completed job.
            </p>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24 bg-paper">
        <div className="ftw-container space-y-12">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-ink">
            What we stand for
          </h2>

          <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-y border-rule">
            {CORE_VALUES.map((val, idx) => {
              const Icon = val.icon
              return (
                <div
                  key={val.title}
                  className={`py-8 border-rule ${
                    idx < 3 ? 'border-b' : idx < 5 ? 'border-b lg:border-b-0' : ''
                  } ${idx % 3 !== 2 ? 'lg:pr-8 lg:border-r' : ''} ${
                    idx % 3 !== 0 ? 'lg:pl-8' : ''
                  } ${idx % 2 === 0 ? 'md:max-lg:pr-8 md:max-lg:border-r' : 'md:max-lg:pl-8'}`}
                >
                  <Icon className="w-5 h-5 text-accent mb-4" aria-hidden="true" />
                  <dt className="font-display text-xl font-bold text-ink">{val.title}</dt>
                  <dd className="text-[15px] text-ink-2 mt-2 leading-relaxed">{val.desc}</dd>
                </div>
              )
            })}
          </dl>
        </div>
      </section>

      <WorkshopLocationSection />
    </div>
  )
}
