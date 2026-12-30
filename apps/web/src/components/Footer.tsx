import Link from 'next/link'
import { MapPin, Phone, Clock, MessageCircle } from 'lucide-react'
import BrandMark from './BrandMark'
import { SITE_CONFIG, getWhatsAppUrl } from '@/lib/seo'

const WA_URL = getWhatsAppUrl('Hello FaroukTechWorld, I need a repair quote for my phone or gadget.')

export default function Footer() {
  return (
    <footer className="bg-field text-field-ink border-t border-rule-dark">
      <div className="ftw-container py-16">
        <div className="pb-10 border-b border-rule-dark flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-md">
            <Link href="/" aria-label="FaroukTechWorld home" className="inline-flex items-center">
              <BrandMark tone="dark" />
            </Link>
            <p className="text-[15px] text-field-muted leading-relaxed">
              Phone, tablet, and gadget repair lab in Mokola, Ibadan — plus express courier repair from Lagos and across Nigeria. Genuine parts, free 30-minute diagnostics, and warranty protection.
            </p>
          </div>
          <a
            href={WA_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-[var(--radius-md)] bg-paper text-ink text-[15px] font-semibold hover:bg-paper-2 transition-colors duration-150 self-start md:self-auto"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Message on WhatsApp</span>
          </a>
        </div>

        <div className="py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <h2 className="font-sans text-sm font-semibold text-field-ink mb-4">Pages</h2>
            <ul className="space-y-2.5 text-[15px] text-field-muted">
              <li>
                <Link href="/services" className="hover:text-field-ink transition-colors duration-150">
                  Repair services
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-field-ink transition-colors duration-150">
                  Pricing and parts
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="hover:text-field-ink transition-colors duration-150">
                  Track repair status
                </Link>
              </li>
              <li>
                <Link href="/quote" className="hover:text-field-ink transition-colors duration-150">
                  Get a free quote
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-field-ink transition-colors duration-150">
                  About us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-sans text-sm font-semibold text-field-ink mb-4">Service areas</h2>
            <ul className="space-y-2.5 text-[15px] text-field-muted">
              <li>
                <Link href="/locations/mokola-ibadan" className="hover:text-field-ink transition-colors duration-150">
                  Mokola, Ibadan Workshop
                </Link>
              </li>
              <li>
                <Link href="/locations/ibadan" className="hover:text-field-ink transition-colors duration-150">
                  All Ibadan Neighborhoods
                </Link>
              </li>
              <li>
                <Link href="/locations/lagos" className="hover:text-field-ink transition-colors duration-150">
                  Lagos (Express Courier)
                </Link>
              </li>
              <li>
                <Link href="/locations/nigeria" className="hover:text-field-ink transition-colors duration-150">
                  Nationwide Nigeria
                </Link>
              </li>
              <li>
                <Link href="/locations" className="hover:text-field-ink transition-colors duration-150">
                  All service locations
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-sans text-sm font-semibold text-field-ink mb-4">Workshop</h2>
            <ul className="space-y-3 text-[15px] text-field-muted">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-field-muted shrink-0 mt-1" aria-hidden="true" />
                <span>
                  {SITE_CONFIG.address.streetAddress}, {SITE_CONFIG.address.addressLocality}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-field-muted shrink-0" aria-hidden="true" />
                <a href={`tel:${SITE_CONFIG.phone}`} className="hover:text-field-ink transition-colors duration-150 tabular-nums">
                  {SITE_CONFIG.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-field-muted shrink-0" aria-hidden="true" />
                <span>{SITE_CONFIG.hours}</span>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-sans text-sm font-semibold text-field-ink mb-4">Direct support</h2>
            <p className="text-[15px] text-field-muted leading-relaxed mb-4">
              Send your phone or gadget model and issue on WhatsApp to confirm part stock or arrange express courier repair.
            </p>
            <a
              href={WA_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-[15px] font-semibold text-field-ink underline underline-offset-4 hover:text-field-muted transition-colors duration-150"
            >
              WhatsApp support
            </a>
          </div>
        </div>

        <div className="pt-6 border-t border-rule-dark text-sm text-field-muted flex flex-col sm:flex-row sm:items-center justify-between gap-2 md:pr-44">
          <p>© {new Date().getFullYear()} {SITE_CONFIG.name}. All rights reserved.</p>
          <p>Mokola, Ibadan, Oyo State, Nigeria</p>
        </div>
      </div>
    </footer>
  )
}
