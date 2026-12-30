import Link from 'next/link'
import { ArrowRight, MessageCircle, ShieldCheck } from 'lucide-react'

const WHATSAPP_URL =
  'https://wa.me/2348095115931?text=' +
  encodeURIComponent(
    'Hello FaroukTechWorld, I want to book a free 30-minute diagnostic at Anjola House, Iyana Sele, Mokola.'
  )

export default function FinalCtaBanner() {
  return (
    <section className="py-12 bg-white">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-[32px] bg-slate-950 text-white p-8 sm:p-14 shadow-2xl">
          <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-purple-600/35 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-emerald-500/20 blur-3xl" />

          <div className="relative z-10 max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-emerald-300">
              <ShieldCheck className="w-4 h-4" />
              ₦0 Diagnostic Fee · Same-Day Turnaround · Warranty Included
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Don&apos;t let a cracked screen slow down your day.
            </h2>

            <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
              Get an honest, upfront quote in minutes on WhatsApp or walk straight into our Mokola, Ibadan lab today.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-sm shadow-lg transition"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp Now
              </a>

              <Link
                href="/quote"
                className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-white hover:bg-purple-50 text-slate-900 font-extrabold text-sm transition"
              >
                Get Instant Online Quote
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
