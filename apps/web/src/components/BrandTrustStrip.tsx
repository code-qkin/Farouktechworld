const BRANDS = [
  'Apple iPhone',
  'Samsung Galaxy',
  'Google Pixel',
  'Xiaomi / Redmi',
  'Tecno',
  'Infinix',
  'iPad & Tablets',
]

export default function BrandTrustStrip() {
  return (
    <section className="border-y border-purple-100 bg-slate-50/70 py-5">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-slate-400 shrink-0">
          Certified Repairs For
        </span>
        <div className="flex flex-wrap items-center justify-center md:justify-end gap-2.5 sm:gap-3">
          {BRANDS.map((brand) => (
            <span
              key={brand}
              className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 text-xs font-extrabold text-slate-700 shadow-2xs"
            >
              {brand}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
