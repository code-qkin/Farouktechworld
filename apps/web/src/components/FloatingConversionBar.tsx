'use client'

import { MessageCircle, Phone } from 'lucide-react'

const WHATSAPP_URL =
  'https://wa.me/2348095115931?text=' +
  encodeURIComponent('Hello FaroukTechWorld, I need a quick repair quote for my device.')

export default function FloatingConversionBar() {
  return (
    <>
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noreferrer"
        className="hidden md:inline-flex fixed bottom-6 right-6 z-[200] items-center gap-2 min-h-[46px] px-5 py-2.5 rounded-full bg-field text-field-ink border border-rule-dark hover:bg-field-elevated shadow-restrained transition-colors duration-150"
      >
        <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span className="text-sm font-semibold">WhatsApp quote</span>
      </a>

      <div
        className="md:hidden fixed bottom-0 inset-x-0 z-[200] bg-paper-glass backdrop-blur-md border-t border-rule px-4 py-2.5"
        style={{ paddingBottom: 'max(0.625rem, env(safe-area-inset-bottom))' }}
      >
        <div className="grid grid-cols-2 gap-2.5 max-w-md mx-auto">
          <a
            href="tel:+2348095115931"
            className="ftw-btn-secondary !min-h-[44px] !py-2 !px-3 text-sm"
          >
            <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Call lab</span>
          </a>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="ftw-btn-primary !min-h-[44px] !py-2 !px-3 text-sm"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>WhatsApp quote</span>
          </a>
        </div>
      </div>
    </>
  )
}
