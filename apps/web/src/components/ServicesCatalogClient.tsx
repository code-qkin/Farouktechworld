'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { MessageCircle, Search } from 'lucide-react'
import { fetchPublicServices, PublicService } from '@/lib/publicApi'
import { getServiceStartingPrice, groupRealServices } from '@/lib/serviceGroups'

const WA_NUMBER = '2348095115931'

export default function ServicesCatalogClient() {
  const [services, setServices] = useState<PublicService[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const loadServices = useCallback(() => {
    setLoading(true)
    setError(null)
    fetchPublicServices()
      .then((list) =>
        setServices([...list].sort((a, b) => a.name.localeCompare(b.name)))
      )
      .catch(() => {
        setError('Could not load workshop services right now. Please try again.')
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    loadServices()
  }, [loadServices])

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return services
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        (s.priceRules || []).some((r) => r.model.toLowerCase().includes(q))
    )
  }, [services, query])

  const groups = useMemo(() => groupRealServices(filteredServices), [filteredServices])

  useEffect(() => {
    if (loading || groups.length === 0) return
    const hash = window.location.hash.replace(/^#/, '')
    if (!hash) return
    const el = document.getElementById(hash)
    if (el) {
      el.scrollIntoView({ behavior: 'auto', block: 'start' })
    }
  }, [loading, groups.length])

  return (
    <div className="space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-rule">
        <div className="max-w-2xl space-y-2.5">
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-ink">
            Workshop repair services
          </h1>
          <p className="text-base text-ink-2">
            Every repair performed in-house at our Mokola lab, synced live with our price list.
          </p>
        </div>

        <div className="w-full md:w-80">
          <label htmlFor="services-search" className="sr-only">
            Search repair service or device model
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="services-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search repair or model..."
              className="ftw-input w-full pl-10"
            />
          </div>
        </div>
      </div>

      {!loading && groups.length > 1 && (
        <nav
          aria-label="Service categories"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {groups.map((grp) => (
            <a
              key={grp.id}
              href={`#${grp.id}`}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-1.5 rounded-full border border-rule bg-paper-2 text-sm font-medium text-ink whitespace-nowrap hover:border-ink transition-colors duration-150 shrink-0"
            >
              <span>{grp.title}</span>
              <span className="text-ink-muted tabular-nums">{grp.services.length}</span>
            </a>
          ))}
        </nav>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] bg-status-danger-soft text-status-danger p-4 flex flex-wrap items-center justify-between gap-4 text-sm font-medium"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={loadServices}
            className="ftw-btn-secondary !min-h-[38px] !py-1.5 !px-4 text-sm"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 border-y border-rule">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className={`py-8 min-h-[168px] border-b border-rule ${
                i % 2 === 1 ? 'md:pr-8 md:border-r' : 'md:pl-8'
              }`}
            >
              <div className="h-5 w-48 bg-paper-2 rounded-[var(--radius-sm)]" />
              <div className="h-4 w-64 max-w-full bg-paper-2 rounded-[var(--radius-sm)] mt-3" />
              <div className="h-9 w-36 bg-paper-2 rounded-[var(--radius-sm)] mt-6" />
            </div>
          ))}
        </div>
      ) : groups.length === 0 ? (
        <div className="rounded-[var(--radius-lg)] bg-paper-2 p-10 text-center space-y-3">
          <p className="text-base text-ink-2">
            No services matched &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="ftw-btn-secondary"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="space-y-14">
          {groups.map((grp) => (
            <section
              key={grp.id}
              id={grp.id}
              className="scroll-mt-24 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-rule">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-ink">
                    {grp.title}
                  </h2>
                  <p className="text-sm sm:text-[15px] text-ink-2 mt-1">{grp.subtitle}</p>
                </div>
                <p className="text-sm text-ink-muted tabular-nums shrink-0">
                  {grp.services.length} option{grp.services.length !== 1 ? 's' : ''}
                  {grp.minPrice > 0 ? `, from ₦${grp.minPrice.toLocaleString()}` : ''}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 border-b border-rule">
                {grp.services.map((svc, idx) => {
                  const startingPrice = getServiceStartingPrice(svc)
                  const modelCount = svc.priceRules?.length || 0
                  const sampleModels = (svc.priceRules || []).slice(0, 3).map((r) => r.model)
                  const extraModels = modelCount - sampleModels.length
                  const waHref = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
                    `Hello FaroukTechWorld, I want to book ${svc.name}.`
                  )}`

                  return (
                    <article
                      key={svc.id}
                      className={`py-6 sm:py-7 flex flex-col justify-between gap-5 border-rule ${
                        idx < grp.services.length - (grp.services.length % 2 === 0 ? 2 : 1)
                          ? 'border-b'
                          : idx === grp.services.length - 1
                            ? ''
                            : 'border-b md:border-b-0'
                      } ${idx % 2 === 0 ? 'md:pr-8 md:border-r' : 'md:pl-8'}`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-baseline justify-between gap-4">
                          <h3 className="font-display text-lg sm:text-xl font-bold text-ink leading-snug min-w-0">
                            {svc.name}
                          </h3>
                          <span className="text-base font-bold text-ink tabular-nums shrink-0 whitespace-nowrap">
                            {startingPrice > 0
                              ? `₦${startingPrice.toLocaleString()}`
                              : 'Ask quote'}
                          </span>
                        </div>

                        <p className="text-sm text-ink-2">
                          {svc.duration || 'Same day'}
                          {modelCount > 0
                            ? `, ${modelCount} model${modelCount !== 1 ? 's' : ''} priced`
                            : ''}
                        </p>

                        {sampleModels.length > 0 && (
                          <p className="text-sm text-ink-muted">
                            {sampleModels.join(', ')}
                            {extraModels > 0 ? `, plus ${extraModels} more` : ''}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noreferrer"
                          className="ftw-btn-field !min-h-[40px] !py-2 !px-4 text-sm"
                        >
                          <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Book</span>
                        </a>
                        <Link
                          href="/pricing"
                          className="text-sm font-semibold text-accent underline underline-offset-4 hover:text-accent-hover transition-colors duration-150 min-h-[40px] inline-flex items-center px-1"
                        >
                          See model prices
                        </Link>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
