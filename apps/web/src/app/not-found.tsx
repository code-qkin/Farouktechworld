import Link from 'next/link'
import { ArrowUpRight, MessageCircle } from 'lucide-react'
import { getWhatsAppUrl } from '@/lib/seo'

const HELPFUL_LINKS = [
  {
    href: '/services',
    title: 'Repair services',
    desc: 'Browse all screen, battery, camera, Face ID, housing, and software repairs.',
  },
  {
    href: '/pricing',
    title: 'Pricing and parts',
    desc: 'Check live model-by-model rates and in-stock replacement parts.',
  },
  {
    href: '/quote',
    title: 'Get a repair quote',
    desc: 'Pick your device model and build an instant repair estimate.',
  },
  {
    href: '/track-order',
    title: 'Track repair status',
    desc: 'Enter your ticket ID to check progress and pickup readiness.',
  },
  {
    href: '/locations',
    title: 'Locations & mail-in',
    desc: 'Visit our Mokola, Ibadan workshop or arrange courier shipping.',
  },
]

export default function NotFound() {
  const waUrl = getWhatsAppUrl(
    'Hello FaroukTechWorld, I hit a missing page on your website and need help finding a repair.'
  )

  return (
    <div className="bg-paper text-ink py-20 sm:py-28">
      <div className="ftw-container space-y-14">
        <div className="max-w-2xl space-y-5">
          <p className="font-mono text-sm font-medium text-ink-muted tabular-nums">404</p>
          <h1 className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.03em] leading-[1.04] text-ink">
            Page not found.
          </h1>
          <p className="text-base sm:text-lg text-ink-2 leading-relaxed">
            The page you requested does not exist or may have moved. Use the links below to jump back in.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link href="/" className="ftw-btn-primary">
              Back to home
            </Link>
            <Link href="/pricing" className="ftw-btn-secondary">
              View repair prices
            </Link>
          </div>
        </div>

        <section className="pt-10 border-t border-rule space-y-6">
          <h2 className="font-display text-xl font-bold text-ink">Helpful links</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-y border-rule">
            {HELPFUL_LINKS.map((item, idx) => (
              <Link
                key={item.href}
                href={item.href}
                className={`group py-6 px-1 sm:px-4 flex flex-col justify-between gap-3 border-rule border-b transition-colors duration-150 hover:bg-paper-2 ${
                  idx % 3 !== 2 ? 'lg:border-r' : ''
                } ${idx % 2 === 0 ? 'sm:max-lg:border-r' : ''}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-display text-lg font-bold text-ink group-hover:text-accent transition-colors duration-150">
                    {item.title}
                  </span>
                  <ArrowUpRight
                    className="w-4 h-4 text-ink-muted group-hover:text-accent shrink-0 mt-1 transition-colors duration-150"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-sm text-ink-2 leading-relaxed">{item.desc}</p>
              </Link>
            ))}

            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="group py-6 px-1 sm:px-4 flex flex-col justify-between gap-3 border-rule border-b transition-colors duration-150 hover:bg-paper-2"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="font-display text-lg font-bold text-ink group-hover:text-accent transition-colors duration-150 inline-flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                  <span>WhatsApp support</span>
                </span>
                <ArrowUpRight
                  className="w-4 h-4 text-ink-muted group-hover:text-accent shrink-0 mt-1 transition-colors duration-150"
                  aria-hidden="true"
                />
              </div>
              <p className="text-sm text-ink-2 leading-relaxed">
                Message our technicians directly if you cannot find what you need.
              </p>
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}
