import { MapPin, Phone, ShieldCheck } from 'lucide-react'

export default function TopAnnouncementBar() {
  return (
    <div className="bg-slate-950 text-slate-200 text-xs border-b border-white/10">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-8 py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="inline-flex items-center gap-1.5 font-semibold text-white">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Open Today: Mon–Sat, 9AM – 6PM
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-slate-400">
            <MapPin className="w-3.5 h-3.5 text-purple-400" />
            Anjola House, Iyana Sele, Mokola, Ibadan
          </span>
          <span className="hidden md:inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            ₦0 Free 30-Min Diagnostics · Pay Only After Testing
          </span>
        </div>

        <a
          href="tel:+2348095115931"
          className="inline-flex items-center gap-1.5 font-bold text-white hover:text-purple-300 transition"
        >
          <Phone className="w-3.5 h-3.5 text-emerald-400" />
          +234 809 511 5931
        </a>
      </div>
    </div>
  )
}
