'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { fetchPublicServices, PublicService } from '@/lib/publicApi'
import { groupRealServices } from '@/lib/serviceGroups'

export default function ServicesSection() {
  const [services, setServices] = useState<PublicService[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    fetchPublicServices()
      .then((list) => {
        setServices(list)
      })
      .finally(() => setLoaded(true))
  }, [])

  const groups = useMemo(() => groupRealServices(services), [services])

  return (
    <section className="py-20 sm:py-24 bg-paper-2 border-y border-rule text-ink">
      <div className="ftw-container">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-10 border-b border-rule">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl sm:text-[2.75rem] font-bold tracking-[-0.03em] leading-[1.08] text-ink max-w-[18ch]">
              What we repair in our workshop.
            </h2>
            <p className="text-base text-ink-2 mt-3 max-w-[48ch]">
              Every repair category below pulls live from our Mokola shop price list.
            </p>
          </div>

          <Link
            href="/pricing"
            className="text-[15px] font-semibold text-accent underline underline-offset-4 hover:text-accent-hover transition-colors duration-150 self-start md:self-auto"
          >
            Explore full pricing and store parts
          </Link>
        </div>

        {!loaded ? (
          <div className="grid grid-cols-1 md:grid-cols-2 border-b border-rule">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className={`py-8 sm:py-10 min-h-[196px] border-rule border-b ${
                  idx % 2 === 1 ? 'md:pr-10 md:border-r' : 'md:pl-10'
                }`}
              >
                <div className="h-6 w-48 bg-paper-3 rounded-[var(--radius-sm)]" />
                <div className="h-4 w-72 max-w-full bg-paper-3 rounded-[var(--radius-sm)] mt-4" />
                <div className="h-4 w-56 max-w-full bg-paper-3 rounded-[var(--radius-sm)] mt-2" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 border-b border-rule">
            {groups.map((grp, idx) => {
              const serviceSummary = grp.services
                .slice(0, 4)
                .map((s) => s.name)
                .join(', ')
              const extraCount = grp.services.length - 4

              return (
                <Link
                  key={grp.id}
                  href={`/services#${grp.id}`}
                  className={`group py-8 sm:py-10 px-1 sm:px-3 flex flex-col justify-between min-h-[208px] border-rule border-b transition-colors duration-150 hover:bg-paper ${
                    idx % 2 === 0 ? 'md:pr-10 md:border-r' : 'md:pl-10'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-ink group-hover:text-accent transition-colors duration-150">
                        {grp.title}
                      </h3>
                      <span className="text-sm sm:text-base font-semibold text-ink tabular-nums shrink-0">
                        {grp.minPrice > 0
                          ? `From ₦${grp.minPrice.toLocaleString()}`
                          : 'Ask quote'}
                      </span>
                    </div>

                    <p className="text-[15px] text-ink-2 mt-2.5 max-w-[48ch] leading-relaxed">
                      {grp.subtitle}
                    </p>
                  </div>

                  <div className="pt-6 flex items-end justify-between gap-4">
                    <p className="text-sm text-ink-muted leading-snug max-w-[48ch]">
                      {serviceSummary}
                      {extraCount > 0 ? `, plus ${extraCount} more` : ''}
                    </p>
                    <ArrowUpRight
                      className="w-5 h-5 text-ink-muted group-hover:text-accent shrink-0 transition-colors duration-150"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
