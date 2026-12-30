'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, MessageCircle, Search } from 'lucide-react'
import { fetchPublicServices, PublicService } from '@/lib/publicApi'
import { getWhatsAppUrl } from '@/lib/seo'

const OTHER_MODEL_VALUE = '__other__'
const QUICK_MODELS = ['iPhone 14 Pro', 'iPhone 13', 'iPhone 12', 'iPhone 11']

interface ResolvedPrice {
  amount: number
  isExact: boolean
  label: string
  matchedModel: string | null
}

function resolveServicePrice(svc: PublicService, deviceQuery: string): ResolvedPrice {
  const q = deviceQuery.trim().toLowerCase()
  const rules = svc.priceRules || []
  if (q && rules.length > 0) {
    const exact = rules.find((r) => r.model.toLowerCase() === q)
    if (exact && exact.price > 0) {
      return {
        amount: exact.price,
        isExact: true,
        label: `₦${exact.price.toLocaleString()}`,
        matchedModel: exact.model,
      }
    }
    if (exact) {
      if (svc.basePrice > 0) {
        return {
          amount: svc.basePrice,
          isExact: false,
          label: `From ₦${svc.basePrice.toLocaleString()}`,
          matchedModel: exact.model,
        }
      }
      return { amount: 0, isExact: false, label: 'Ask quote', matchedModel: exact.model }
    }
    const partial = rules.find(
      (r) =>
        r.price > 0 &&
        (r.model.toLowerCase().includes(q) || q.includes(r.model.toLowerCase()))
    )
    if (partial) {
      return {
        amount: partial.price,
        isExact: true,
        label: `₦${partial.price.toLocaleString()}`,
        matchedModel: partial.model,
      }
    }
  }
  if (svc.basePrice > 0) {
    return {
      amount: svc.basePrice,
      isExact: false,
      label: `From ₦${svc.basePrice.toLocaleString()}`,
      matchedModel: null,
    }
  }
  const positivePrices = rules.map((r) => r.price).filter((p) => p > 0)
  if (positivePrices.length > 0) {
    const min = Math.min(...positivePrices)
    return {
      amount: min,
      isExact: false,
      label: `From ₦${min.toLocaleString()}`,
      matchedModel: null,
    }
  }
  return { amount: 0, isExact: false, label: 'Ask quote', matchedModel: null }
}

export default function QuotePage() {
  const [services, setServices] = useState<PublicService[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const [selectedModel, setSelectedModel] = useState('iPhone 14 Pro')
  const [customModel, setCustomModel] = useState('')
  const [serviceFilter, setServiceFilter] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const loadServices = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const list = await fetchPublicServices()
      const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name))
      setServices(sorted)
      if (sorted.length > 0) {
        setSelectedIds((prev) => {
          if (prev.length > 0) return prev
          const preferred =
            sorted.find((s) => s.name.toLowerCase().includes('screen change (oled')) ||
            sorted.find((s) => s.name.toLowerCase().includes('screen')) ||
            sorted[0]
          return [String(preferred.id)]
        })
      }
    } catch {
      setLoadError('Could not load live repair prices right now. Try again or message us on WhatsApp.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadServices()
  }, [loadServices])

  const allSupportedModels = useMemo(() => {
    const map = new Map<string, string>()
    for (const svc of services) {
      for (const rule of svc.priceRules || []) {
        const model = rule.model.trim()
        if (!model) continue
        const key = model.toLowerCase()
        if (!map.has(key)) map.set(key, model)
      }
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b))
  }, [services])

  const activeDeviceName =
    selectedModel === OTHER_MODEL_VALUE ? customModel.trim() : selectedModel

  const filteredServices = useMemo(() => {
    const q = serviceFilter.trim().toLowerCase()
    if (!q) return services
    return services.filter(
      (svc) =>
        svc.name.toLowerCase().includes(q) ||
        svc.category.toLowerCase().includes(q) ||
        (svc.priceRules || []).some((r) => r.model.toLowerCase().includes(q))
    )
  }, [services, serviceFilter])

  const resolvedAll = useMemo(
    () =>
      services.map((svc) => ({
        svc,
        resolved: resolveServicePrice(svc, activeDeviceName),
      })),
    [services, activeDeviceName]
  )

  const resolvedFiltered = useMemo(() => {
    const allowedIds = new Set(filteredServices.map((s) => String(s.id)))
    return resolvedAll.filter((item) => allowedIds.has(String(item.svc.id)))
  }, [resolvedAll, filteredServices])

  const selectedItems = useMemo(
    () => resolvedAll.filter((item) => selectedIds.includes(String(item.svc.id))),
    [resolvedAll, selectedIds]
  )

  const total = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.resolved.amount, 0),
    [selectedItems]
  )

  const hasAskQuoteItem = selectedItems.some((item) => item.resolved.amount === 0)
  const hasStartingPriceItem = selectedItems.some(
    (item) => item.resolved.amount > 0 && !item.resolved.isExact
  )

  function toggleService(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  function handleQuickModel(model: string) {
    const match = allSupportedModels.find((m) => m.toLowerCase() === model.toLowerCase())
    if (match) {
      setSelectedModel(match)
    } else {
      setSelectedModel(OTHER_MODEL_VALUE)
      setCustomModel(model)
    }
  }

  const deviceLabel = activeDeviceName || 'my device'
  const whatsappMessage =
    selectedItems.length > 0
      ? `Hello FaroukTechWorld, I want a repair quote for ${deviceLabel}: ${selectedItems
          .map((item) => `${item.svc.name} (${item.resolved.label})`)
          .join(', ')}.${
          total > 0
            ? ` Estimated total: ${hasStartingPriceItem || hasAskQuoteItem ? 'from ' : ''}₦${total.toLocaleString()}.`
            : ''
        }`
      : `Hello FaroukTechWorld, I want a repair quote for ${deviceLabel}.`

  return (
    <div className="bg-paper text-ink py-14 sm:py-20">
      <div className="ftw-container space-y-10">
        <div className="max-w-2xl space-y-2.5 pb-8 border-b border-rule">
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-ink">
            Get a repair quote
          </h1>
          <p className="text-base text-ink-2">
            Pick your device model and needed repairs for an instant workshop estimate, whether you walk in or ship from anywhere in the world.
          </p>
        </div>

        {loadError && (
          <div
            role="alert"
            className="rounded-[var(--radius-md)] bg-status-danger-soft text-status-danger p-4 flex flex-wrap items-center justify-between gap-4 text-sm font-medium"
          >
            <span>{loadError}</span>
            <button
              type="button"
              onClick={loadServices}
              className="ftw-btn-secondary !min-h-[38px] !py-1.5 !px-4 text-sm"
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-7 space-y-8 min-w-0">
            <div className="space-y-3">
              <label
                htmlFor="quote-model-select"
                className="block text-sm font-semibold text-ink tabular-nums"
              >
                Device model{allSupportedModels.length > 0 ? ` (${allSupportedModels.length})` : ''}
              </label>

              <select
                id="quote-model-select"
                value={
                  selectedModel === OTHER_MODEL_VALUE ||
                  allSupportedModels.includes(selectedModel) ||
                  allSupportedModels.length === 0
                    ? selectedModel
                    : OTHER_MODEL_VALUE
                }
                onChange={(e) => {
                  const value = e.target.value
                  setSelectedModel(value)
                }}
                disabled={loading}
                className="ftw-input w-full cursor-pointer font-medium"
              >
                {allSupportedModels.length === 0 ? (
                  <option value={selectedModel}>
                    {loading ? 'Loading supported models...' : 'Other device model'}
                  </option>
                ) : (
                  <>
                    {allSupportedModels.map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))}
                    <option value={OTHER_MODEL_VALUE}>Other device model</option>
                  </>
                )}
              </select>

              {(selectedModel === OTHER_MODEL_VALUE ||
                (!loading &&
                  allSupportedModels.length > 0 &&
                  !allSupportedModels.includes(selectedModel))) && (
                <div className="space-y-1.5 pt-1">
                  <label
                    htmlFor="quote-custom-model"
                    className="block text-sm font-medium text-ink-2"
                  >
                    Enter your phone, tablet, or gadget model
                  </label>
                  <input
                    id="quote-custom-model"
                    type="text"
                    value={customModel}
                    onChange={(e) => setCustomModel(e.target.value)}
                    placeholder="e.g. Samsung Galaxy S24 Ultra, Google Pixel 8, iPad Pro"
                    className="ftw-input w-full"
                  />
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-1">
                {QUICK_MODELS.map((model) => {
                  const active = activeDeviceName.toLowerCase() === model.toLowerCase()
                  return (
                    <button
                      key={model}
                      type="button"
                      onClick={() => handleQuickModel(model)}
                      aria-pressed={active}
                      className={`min-h-[38px] px-3.5 py-1 rounded-full text-sm font-medium border transition-colors duration-150 ${
                        active
                          ? 'bg-field text-field-ink border-field'
                          : 'bg-paper text-ink-2 border-rule hover:border-ink'
                      }`}
                    >
                      {model}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <p className="text-sm font-semibold text-ink tabular-nums">
                  Select repairs needed{services.length > 0 ? ` (${services.length})` : ''}
                </p>

                <div className="w-full sm:w-64">
                  <label htmlFor="quote-service-search" className="sr-only">
                    Filter repair services
                  </label>
                  <div className="relative">
                    <Search
                      className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="quote-service-search"
                      type="search"
                      value={serviceFilter}
                      onChange={(e) => setServiceFilter(e.target.value)}
                      placeholder="Filter repair services..."
                      className="ftw-input w-full pl-10 !min-h-[42px]"
                    />
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div
                      key={i}
                      className="h-28 rounded-[var(--radius-md)] border border-rule bg-paper-2"
                    />
                  ))}
                </div>
              ) : resolvedFiltered.length === 0 ? (
                <div className="rounded-[var(--radius-md)] bg-paper-2 p-8 text-center space-y-3">
                  <p className="text-sm text-ink-2">
                    No repair services matched &ldquo;{serviceFilter}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => setServiceFilter('')}
                    className="ftw-btn-secondary !min-h-[40px] text-sm"
                  >
                    Clear filter
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {resolvedFiltered.map(({ svc, resolved }) => {
                    const id = String(svc.id)
                    const active = selectedIds.includes(id)
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleService(id)}
                        className={`text-left p-4 rounded-[var(--radius-md)] border transition-colors duration-150 flex items-start justify-between gap-3 ${
                          active
                            ? 'border-accent bg-accent-soft text-ink'
                            : 'border-rule bg-paper hover:border-ink text-ink'
                        }`}
                      >
                        <div className="min-w-0 space-y-1">
                          <p className="font-semibold text-[15px] leading-snug text-ink">
                            {svc.name}
                          </p>
                          <p className="text-sm text-ink-muted">
                            {svc.duration || 'Same day'}
                            {resolved.matchedModel ? `, ${resolved.matchedModel}` : ''}
                          </p>
                          <p className="font-display text-base font-bold text-ink tabular-nums pt-0.5">
                            {resolved.label}
                          </p>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                            active
                              ? 'bg-accent border-accent text-accent-ink'
                              : 'border-rule bg-paper'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5" />}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-[var(--radius-lg)] bg-paper-2 p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl font-bold text-ink">Estimate summary</h2>
              <p className="text-sm text-ink-muted mt-0.5">
                {activeDeviceName || 'Device not specified'}
              </p>
            </div>

            {selectedItems.length === 0 ? (
              <p className="text-sm text-ink-2 py-4 border-y border-rule">
                Select one or more repairs to calculate an estimate.
              </p>
            ) : (
              <ul className="divide-y divide-rule border-y border-rule">
                {selectedItems.map(({ svc, resolved }) => (
                  <li
                    key={String(svc.id)}
                    className="py-3 flex items-baseline justify-between gap-4 text-sm"
                  >
                    <span className="text-ink font-medium">{svc.name}</span>
                    <span className="text-ink font-bold tabular-nums shrink-0 whitespace-nowrap">
                      {resolved.label}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="space-y-1">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm font-medium text-ink-2">Estimated total</span>
                <span className="font-display text-3xl font-bold text-ink tabular-nums">
                  {selectedItems.length === 0
                    ? '₦0'
                    : total > 0
                      ? `${hasStartingPriceItem || hasAskQuoteItem ? 'From ' : ''}₦${total.toLocaleString()}`
                      : 'Ask quote'}
                </span>
              </div>
              {(hasAskQuoteItem || hasStartingPriceItem) && selectedItems.length > 0 && (
                <p className="text-xs text-ink-muted">
                  One or more selected services need a quick model check on WhatsApp to confirm the exact final price.
                </p>
              )}
            </div>

            <p className="text-sm text-ink-muted leading-relaxed">
              Free 30-minute diagnostic before any repair begins. Walk in at our Mokola, Ibadan lab or ship your device from anywhere in the world.
            </p>

            <a
              href={getWhatsAppUrl(whatsappMessage)}
              target="_blank"
              rel="noreferrer"
              className="ftw-btn-primary w-full"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Send estimate on WhatsApp</span>
            </a>

            {selectedItems.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="w-full text-sm font-medium text-ink-muted hover:text-ink underline underline-offset-4 transition-colors duration-150"
              >
                Clear selected repairs
              </button>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}
