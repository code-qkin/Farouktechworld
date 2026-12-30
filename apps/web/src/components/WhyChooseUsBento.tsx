export default function WhyChooseUsBento() {
  return (
    <section className="py-20 sm:py-24 bg-paper text-ink">
      <div className="ftw-container space-y-14 sm:space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
          <div className="lg:col-span-6">
            <h2 className="font-display text-3xl sm:text-[2.75rem] font-bold tracking-[-0.03em] leading-[1.08] text-ink max-w-[18ch]">
              Inspect your phone first. Pay when it works.
            </h2>
          </div>
          <div className="lg:col-span-6">
            <p className="text-ink-2 text-base sm:text-lg leading-relaxed max-w-[54ch]">
              Every repair starts with a free 30-minute diagnostic at Anjola House, Mokola. We show you exact part grades upfront, keep your data untouched on hardware swaps, and back our work with workshop warranty protection.
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-2 lg:grid-cols-4 border-y border-rule">
          <div className="py-7 pr-6 border-b lg:border-b-0 border-r border-rule">
            <dt className="text-sm text-ink-muted">Devices restored in Ibadan</dt>
            <dd className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-ink tabular-nums mt-2">
              10,000+
            </dd>
          </div>
          <div className="py-7 pl-6 lg:px-6 border-b lg:border-b-0 lg:border-r border-rule">
            <dt className="text-sm text-ink-muted">First-time fix rate</dt>
            <dd className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-ink tabular-nums mt-2">
              98%
            </dd>
          </div>
          <div className="py-7 pr-6 lg:px-6 border-r border-rule">
            <dt className="text-sm text-ink-muted">Free diagnostic turnaround</dt>
            <dd className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-ink tabular-nums mt-2">
              30 min
            </dd>
          </div>
          <div className="py-7 pl-6">
            <dt className="text-sm text-ink-muted">Fee if we cannot fix it</dt>
            <dd className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] text-ink tabular-nums mt-2">
              ₦0
            </dd>
          </div>
        </dl>

        <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-6 lg:gap-8">
          <figure className="min-w-0">
            <div className="rounded-[var(--radius-lg)] overflow-hidden border border-rule bg-paper-2 aspect-[4/3]">
              <img
                src="/images/aboutimg.jpeg"
                alt="FaroukTechWorld technician performing precision screen and flex repair under a 4K microscope"
                width={1200}
                height={1600}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <figcaption className="mt-3.5 space-y-1">
              <p className="font-display text-lg font-bold text-ink">
                Precision display, flex bonding, and Face ID lab
              </p>
              <p className="text-sm text-ink-2">
                Screen line and ink removal, flex bonding, and Face ID restoration under 4K magnification.
              </p>
            </figcaption>
          </figure>

          <figure className="min-w-0">
            <div className="rounded-[var(--radius-lg)] overflow-hidden border border-rule bg-paper-2 aspect-[4/3] md:aspect-[1/1]">
              <img
                src="/images/aboutimg1.jpeg"
                alt="4K optical microscope and precision phone repair bench at FaroukTechWorld"
                width={1200}
                height={1600}
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="mt-3.5 space-y-1">
              <p className="font-display text-lg font-bold text-ink">
                Data-safe OEM hardware replacements
              </p>
              <p className="text-sm text-ink-2">
                Screens, batteries, and ports swapped while keeping your photos and apps untouched.
              </p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
