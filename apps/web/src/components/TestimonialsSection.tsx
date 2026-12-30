const REVIEWS = [
  {
    name: 'Tobi Ogunleye',
    area: 'Bodija',
    device: 'iPhone 14 Pro OLED',
    quote:
      'Dropped my phone at 11am with a dead screen. By 11:50am True Tone and Face ID worked like factory new. Zero stories.',
  },
  {
    name: 'Zainab Adeyemi',
    area: 'UI / Agbowo',
    device: 'Samsung S23 Charging',
    quote:
      'Two other shops told me my phone could not be fixed. FaroukTechWorld ran a free diagnostic, replaced the charging port in 40 minutes, and saved me ₦70k.',
  },
  {
    name: 'Chinedu Okafor',
    area: 'Ring Road',
    device: 'iPhone 13 Display & Flex Repair',
    quote:
      'My iPhone 13 screen had green lines and stopped responding to touch. Precision flex bonding and display repair restored it with every single photo intact.',
  },
]

export default function TestimonialsSection() {
  return (
    <section className="py-20 sm:py-24 bg-paper-2 border-b border-rule text-ink">
      <div className="ftw-container">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-10 border-b border-rule">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-ink">
            4.9 stars across Ibadan.
          </h2>
          <p className="text-sm text-ink-muted">Walk-in and Google reviews</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-rule">
          {REVIEWS.map((rev) => (
            <figure
              key={rev.name}
              className="py-8 md:py-10 md:px-8 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-6"
            >
              <blockquote className="text-base sm:text-[17px] text-ink leading-relaxed">
                &ldquo;{rev.quote}&rdquo;
              </blockquote>
              <figcaption className="text-sm">
                <p className="font-semibold text-ink">{rev.name}</p>
                <p className="text-ink-muted mt-0.5">
                  {rev.area}, {rev.device}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
