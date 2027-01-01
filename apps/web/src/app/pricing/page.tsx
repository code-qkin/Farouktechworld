'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, MessageCircle, Search } from 'lucide-react'
import { fetchPublicParts, fetchPublicServices, PublicPart, PublicService } from '@/lib/publicApi'

const WA_NUMBER = '2348095115931'

function waLink(text: string) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`
}

export default function PricingPage() {
  const [tab, setTab] = useState<'services' | 'parts'>('services')
  const [query, setQuery] = useState('')

  const [services, setServices] = useState<PublicService[]>([])
  const [servicesLoading, setServicesLoading] = useState(true)
  const [servicesError, setServicesError] = useState<string | null>(null)
  const [expandedService, setExpandedService] = useState<string | number | null>(null)

  const [parts, setParts] = useState<PublicPart[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [subcategories, setSubcategories] = useState<string[]>([])
  const [selectedSubcategory, setSelectedSubcategory] = useState('all')
  const [inStockOnly, setInStockOnly] = useState(true)
  const [partsPage, setPartsPage] = useState(1)
  const [partsLastPage, setPartsLastPage] = useState(1)
  const [partsTotal, setPartsTotal] = useState(0)
  const [partsLoading, setPartsLoading] = useState(true)
  const [partsError, setPartsError] = useState<string | null>(null)

  const loadServices = useCallback(() => {
    setServicesLoading(true)
    setServicesError(null)
    fetchPublicServices()
      .then((list) => {
        setServices(list)
        if (list.length > 0) setExpandedService(list[0].id)
      })
      .catch(() => {
        setServicesError('Could not load repair service prices right now. Please try again.')
      })
      .finally(() => setServicesLoading(false))
  }, [])

  const loadParts = useCallback(() => {
    setPartsLoading(true)
    setPartsError(null)
    fetchPublicParts({
      search: tab === 'parts' ? query : '',
      category: selectedCategory,
      subcategory: selectedCategory !== 'all' ? selectedSubcategory : 'all',
      inStockOnly,
      page: partsPage,
      perPage: 24,
    })
      .then((res) => {
        setParts(res.parts)
        setCategories(res.categories)
        setSubcategories(res.subcategories || [])
        setPartsTotal(res.total)
        setPartsLastPage(res.lastPage)
      })
      .catch(() => {
        setPartsError('Could not load store parts and accessories right now. Please try again.')
      })
      .finally(() => setPartsLoading(false))
  }, [tab, query, selectedCategory, selectedSubcategory, inStockOnly, partsPage])

  useEffect(() => {
    loadServices()
  }, [loadServices])

  useEffect(() => {
    const timer = setTimeout(loadParts, 200)
    return () => clearTimeout(timer)
  }, [loadParts])

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return services
    return services
      .map((s) => {
        const nameMatch = s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
        const matchingRules = (s.priceRules || []).filter((r) => r.model.toLowerCase().includes(q))
        if (!nameMatch && matchingRules.length === 0) return null
        return {
          ...s,
          priceRules: nameMatch ? s.priceRules : matchingRules,
        }
      })
      .filter(Boolean) as PublicService[]
  }, [services, query])

  return (
    <div className="bg-paper text-ink py-14 sm:py-20">
      <div className="ftw-container space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-rule">
          <div className="max-w-2xl space-y-2.5">
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-ink">
              Repair pricing and store catalog
            </h1>
            <p className="text-base text-ink-2">
              Device-specific repair rates and genuine OEM parts and phone accessories in Ibadan.
            </p>
          </div>

          <div className="w-full md:w-80">
            <label htmlFor="pricing-search" className="sr-only">
              {tab === 'services'
                ? 'Search repair service or device model'
                : 'Search parts, screens, or chargers'}
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="pricing-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setPartsPage(1)
                }}
                placeholder={
                  tab === 'services'
                    ? 'Search service or model...'
                    : 'Search parts or accessories...'
                }
                className="ftw-input w-full pl-10"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Catalog sections"
            className="inline-flex bg-paper-2 p-1 rounded-[var(--radius-md)] border border-rule gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'services'}
              onClick={() => {
                setTab('services')
                setQuery('')
              }}
              className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-[var(--radius-sm)] text-sm font-semibold transition-colors duration-150 ${
                tab === 'services'
                  ? 'bg-paper text-ink shadow-restrained'
                  : 'text-ink-2 hover:text-ink'
              }`}
            >
              <span>Repair services</span>
              <span className="text-ink-muted tabular-nums">{services.length}</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === 'parts'}
              onClick={() => {
                setTab('parts')
                setQuery('')
                setPartsPage(1)
              }}
              className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-[var(--radius-sm)] text-sm font-semibold transition-colors duration-150 ${
                tab === 'parts'
                  ? 'bg-paper text-ink shadow-restrained'
                  : 'text-ink-2 hover:text-ink'
              }`}
            >
              <span>Store parts and accessories</span>
              <span className="text-ink-muted tabular-nums">{partsTotal}</span>
            </button>
          </div>

          {tab === 'parts' && (
            <label className="inline-flex items-center gap-2.5 min-h-[44px] px-4 rounded-[var(--radius-md)] border border-rule bg-paper text-sm font-medium text-ink cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked)
                  setPartsPage(1)
                }}
                className="w-4 h-4 accent-accent"
              />
              <span>In stock only</span>
            </label>
          )}
        </div>

        {tab === 'services' ? (
          servicesError ? (
            <div
              role="alert"
              className="rounded-[var(--radius-md)] bg-status-danger-soft text-status-danger p-4 flex flex-wrap items-center justify-between gap-4 text-sm font-medium"
            >
              <span>{servicesError}</span>
              <button
                type="button"
                onClick={loadServices}
                className="ftw-btn-secondary !min-h-[38px] !py-1.5 !px-4 text-sm"
              >
                Retry
              </button>
            </div>
          ) : servicesLoading ? (
            <div className="border-y border-rule divide-y divide-rule">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="py-5 flex items-center justify-between gap-4">
                  <div className="h-5 w-56 bg-paper-2 rounded-[var(--radius-sm)]" />
                  <div className="h-5 w-24 bg-paper-2 rounded-[var(--radius-sm)]" />
                </div>
              ))}
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="rounded-[var(--radius-lg)] bg-paper-2 p-10 text-center text-ink-2 text-[15px]">
              No repair services matched &ldquo;{query}&rdquo;. Try another device model or{' '}
              <a
                href={waLink(`Hello FaroukTechWorld, I need a repair quote for: ${query}`)}
                target="_blank"
                rel="noreferrer"
                className="text-accent font-semibold underline underline-offset-4 hover:text-accent-hover"
              >
                ask us on WhatsApp
              </a>
              .
            </div>
          ) : (
            <div className="border-y border-rule divide-y divide-rule">
              {filteredServices.map((s) => {
                const rules = s.priceRules || []
                const isOpen = Boolean(query.trim()) || expandedService === s.id
                const positivePrices = rules
                  .map((r) => r.price)
                  .filter((p) => Number.isFinite(p) && p > 0)
                const minRulePrice =
                  positivePrices.length > 0 ? Math.min(...positivePrices) : 0
                const startingPrice =
                  minRulePrice > 0 ? minRulePrice : s.basePrice > 0 ? s.basePrice : 0
                const panelId = `service-panel-${s.id}`

                return (
                  <div key={s.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedService(expandedService === s.id ? null : s.id)
                      }
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      className="w-full py-5 px-2 flex flex-wrap items-center justify-between gap-4 text-left hover:bg-paper-2/60 transition-colors duration-150"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <h2 className="font-display font-bold text-ink text-lg sm:text-xl leading-snug">
                          {s.name}
                        </h2>
                        <p className="text-sm text-ink-muted">
                          {s.duration}
                          {rules.length > 0
                            ? `, ${rules.length} model${rules.length !== 1 ? 's' : ''}`
                            : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right">
                          <p className="text-xs text-ink-muted">
                            {startingPrice > 0 ? 'From' : 'Pricing'}
                          </p>
                          <p className="font-display text-lg font-bold text-ink tabular-nums">
                            {startingPrice > 0
                              ? `₦${startingPrice.toLocaleString()}`
                              : 'Request quote'}
                          </p>
                        </div>
                        <ChevronDown
                          aria-hidden="true"
                          className={`w-5 h-5 text-ink-muted transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-accent' : ''
                          }`}
                        />
                      </div>
                    </button>

                    {isOpen && (
                      <div
                        id={panelId}
                        className="bg-paper-2 px-4 sm:px-6 py-5 border-t border-rule"
                      >
                        {rules.length > 0 ? (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8">
                            {rules.map((r) => {
                              const rulePriceText =
                                r.price > 0
                                  ? `₦${r.price.toLocaleString()}`
                                  : s.basePrice > 0
                                    ? `From ₦${s.basePrice.toLocaleString()}`
                                    : 'Ask quote'
                              const ruleWaText =
                                r.price > 0
                                  ? `Hello FaroukTechWorld, I want to book ${s.name} for ${r.model} (₦${r.price.toLocaleString()}).`
                                  : s.basePrice > 0
                                    ? `Hello FaroukTechWorld, I want a quote for ${s.name} on ${r.model} (from ₦${s.basePrice.toLocaleString()}).`
                                    : `Hello FaroukTechWorld, I want a quote for ${s.name} on ${r.model}.`
                              return (
                                <div
                                  key={r.id}
                                  className="py-3 border-b border-rule/80 flex items-center justify-between gap-3"
                                >
                                  <span className="text-sm font-medium text-ink truncate min-w-0">
                                    {r.model}
                                  </span>
                                  <div className="flex items-center gap-3 shrink-0">
                                    <span className="text-sm font-bold text-ink tabular-nums whitespace-nowrap">
                                      {rulePriceText}
                                    </span>
                                    <a
                                      href={waLink(ruleWaText)}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-sm font-semibold text-accent underline underline-offset-4 hover:text-accent-hover min-h-[36px] inline-flex items-center"
                                    >
                                      Book
                                    </a>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <p className="text-sm text-ink-2">
                              Standard rate starts at{' '}
                              <strong className="text-ink tabular-nums">
                                ₦{s.basePrice.toLocaleString()}
                              </strong>
                              . Free 30-minute diagnostics at our Mokola workshop.
                            </p>
                            <a
                              href={waLink(
                                `Hello FaroukTechWorld, I would like to book ${s.name}.`
                              )}
                              target="_blank"
                              rel="noreferrer"
                              className="ftw-btn-field !min-h-[42px] text-sm"
                            >
                              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>Book on WhatsApp</span>
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )
        ) : (
          <div className="space-y-6">
            {categories.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all')
                    setSelectedSubcategory('all')
                    setPartsPage(1)
                  }}
                  className={`min-h-[40px] px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    selectedCategory === 'all'
                      ? 'bg-field text-field-ink'
                      : 'bg-paper border border-rule text-ink-2 hover:border-ink'
                  }`}
                >
                  All categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat)
                      setSelectedSubcategory('all')
                      setPartsPage(1)
                    }}
                    className={`min-h-[40px] px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      selectedCategory === cat
                        ? 'bg-field text-field-ink'
                        : 'bg-paper border border-rule text-ink-2 hover:border-ink'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {selectedCategory !== 'all' && subcategories.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSubcategory('all')
                    setPartsPage(1)
                  }}
                  className={`min-h-[36px] px-3.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    selectedSubcategory === 'all'
                      ? 'bg-accent text-white'
                      : 'bg-paper-2 border border-rule text-ink-2 hover:border-ink'
                  }`}
                >
                  All {selectedCategory}
                </button>
                {subcategories.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => {
                      setSelectedSubcategory(sub)
                      setPartsPage(1)
                    }}
                    className={`min-h-[36px] px-3.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      selectedSubcategory === sub
                        ? 'bg-accent text-white'
                        : 'bg-paper-2 border border-rule text-ink-2 hover:border-ink'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}

            {partsError ? (
              <div
                role="alert"
                className="rounded-[var(--radius-md)] bg-status-danger-soft text-status-danger p-4 flex flex-wrap items-center justify-between gap-4 text-sm font-medium"
              >
                <span>{partsError}</span>
                <button
                  type="button"
                  onClick={loadParts}
                  className="ftw-btn-secondary !min-h-[38px] !py-1.5 !px-4 text-sm"
                >
                  Retry
                </button>
              </div>
            ) : partsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <div
                    key={i}
                    className="h-44 rounded-[var(--radius-md)] bg-paper-2 border border-rule"
                  />
                ))}
              </div>
            ) : parts.length === 0 ? (
              <div className="rounded-[var(--radius-lg)] bg-paper-2 p-10 text-center text-ink-2 text-[15px]">
                No store products matched your filter.
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {parts.map((p) => (
                    <article
                      key={p.id}
                      className="rounded-[var(--radius-md)] border border-rule bg-paper p-5 flex flex-col justify-between gap-4 hover:border-ink transition-colors duration-150"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-ink-muted truncate">
                            {p.category}{p.subcategory ? ` · ${p.subcategory}` : ''}
                          </span>
                          <span
                            className={`font-semibold px-2 py-0.5 rounded-[var(--radius-sm)] shrink-0 ${
                              p.inStock
                                ? 'bg-status-success-soft text-status-success'
                                : 'bg-status-danger-soft text-status-danger'
                            }`}
                          >
                            {p.inStock ? 'In stock' : 'Out of stock'}
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-ink text-base leading-snug line-clamp-2">
                          {p.name}
                        </h3>
                        {p.model && (
                          <p className="text-sm text-ink-muted truncate">{p.model}</p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-rule flex items-center justify-between gap-2">
                        <p className="font-display text-lg font-bold text-ink tabular-nums">
                          ₦{p.price.toLocaleString()}
                        </p>
                        <a
                          href={waLink(
                            `Hello FaroukTechWorld, I would like to order "${p.name}" (₦${p.price.toLocaleString()}).`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="ftw-btn-field !min-h-[38px] !py-1.5 !px-3 text-sm"
                        >
                          <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Order</span>
                        </a>
                      </div>
                    </article>
                  ))}
                </div>

                {partsLastPage > 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-rule">
                    <p className="text-sm text-ink-2 tabular-nums">
                      Page <strong className="text-ink">{partsPage}</strong> of{' '}
                      <strong className="text-ink">{partsLastPage}</strong> ({partsTotal.toLocaleString()} items)
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPartsPage((p) => Math.max(1, p - 1))}
                        disabled={partsPage <= 1}
                        className="ftw-btn-secondary !min-h-[44px] !px-4 text-sm"
                      >
                        <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Prev</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPartsPage((p) => Math.min(partsLastPage, p + 1))}
                        disabled={partsPage >= partsLastPage}
                        className="ftw-btn-secondary !min-h-[44px] !px-4 text-sm"
                      >
                        <span>Next</span>
                        <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
