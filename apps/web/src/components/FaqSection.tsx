'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { HOME_FAQS, getWhatsAppUrl } from '@/lib/seo'

const WA_URL = getWhatsAppUrl('Hello FaroukTechWorld, I have a question about a phone or gadget repair.')

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  return (
    <section className="py-20 sm:py-24 bg-paper text-ink">
      <div className="ftw-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-3">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-[1.1] text-ink max-w-[14ch]">
            Straight answers before you visit.
          </h2>
          <p className="text-[15px] text-ink-2 leading-relaxed">
            Still unsure?{' '}
            <a
              href={WA_URL}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-accent underline underline-offset-4 hover:text-accent-hover transition-colors duration-150"
            >
              Message our technicians directly.
            </a>
          </p>
        </div>

        <div className="lg:col-span-8 divide-y divide-rule border-y border-rule">
          {HOME_FAQS.map((faq, idx) => {
            const isOpen = openIdx === idx
            const panelId = `faq-panel-${idx}`
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full min-h-[56px] flex items-center justify-between gap-4 py-5 text-left group"
                >
                  <span className="font-display text-lg font-bold text-ink group-hover:text-accent transition-colors duration-150">
                    {faq.q}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isOpen
                        ? 'bg-accent border-accent text-accent-ink rotate-45'
                        : 'border-rule text-ink-2'
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                  </span>
                </button>
                <p
                  id={panelId}
                  className={
                    isOpen
                      ? 'pb-6 pr-8 text-[15px] sm:text-base text-ink-2 leading-relaxed max-w-[65ch]'
                      : 'hidden'
                  }
                >
                  {faq.a}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
