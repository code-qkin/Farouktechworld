'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { fetchPublicServices, PublicService, ServicePriceRule } from '@/lib/publicApi'

const WA_NUMBER = '2348095115931'

export default function HeroSection() {
  const [services, setServices] = useState<PublicService[]>([])
  const [selectedServiceId, setSelectedServiceId] = useState<string>('')
  const [selectedModel, setSelectedModel] = useState<string>('')
  const [loadError, setLoadError] = useState<string | null>(null)

  const loadServices = useCallback(() => {
    setLoadError(null)
    fetchPublicServices()
      .then((list) => {
        const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name))
        setServices(sorted)
        if (sorted.length > 0) {
          const preferred =
            sorted.find((s) => s.name.toLowerCase().includes('screen change (oled')) ||
            sorted.find((s) => s.name.toLowerCase().includes('screen')) ||
            sorted[0]
          setSelectedServiceId(String(preferred.id))
          const rules = preferred.priceRules || []
          const firstPriced = rules.find((r) => r.price > 0) || rules[0]
          setSelectedModel(firstPriced?.model || '')
        }
      })
      .catch(() => {
        setLoadError('Could not load live service prices.')
      })
  }, [])

  useEffect(() => {
    loadServices()
  }, [loadServices])

  const allUniqueModels = useMemo(() => {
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

  const currentService = useMemo(
    () => services.find((s) => String(s.id) === selectedServiceId) || services[0] || null,
    [services, selectedServiceId]
  )

  const availableModels: ServicePriceRule[] = useMemo(() => {
    const rules = currentService?.priceRules || []
    if (rules.length > 0) return rules
    return allUniqueModels.map((model) => ({ id: model, model, price: 0 }))
  }, [currentService, allUniqueModels])

  const selectedRule = useMemo(
    () =>
      availableModels.find((r) => r.model === selectedModel) ||
      availableModels.find((r) => r.price > 0) ||
      availableModels[0] ||
      null,
    [availableModels, selectedModel]
  )

  const rulePrice = selectedRule?.price || 0
  const basePrice = currentService?.basePrice || 0
  const displayServiceName = currentService?.name || 'Phone Repair'
  const displayModelName = selectedRule?.model || 'Your Device'

  const priceLabel =
    rulePrice > 0
      ? `${currentService?.duration || 'Same day'} workshop rate`
      : basePrice > 0
        ? 'Starting workshop rate'
        : 'Custom workshop quote'

  const priceDisplay =
    rulePrice > 0
      ? `₦${rulePrice.toLocaleString()}`
      : basePrice > 0
        ? `From ₦${basePrice.toLocaleString()}`
        : 'Ask quote'

  const waQuoteMessage =
    rulePrice > 0
      ? `Hello FaroukTechWorld, I want to book ${displayServiceName} for ${displayModelName} (₦${rulePrice.toLocaleString()}).`
      : basePrice > 0
        ? `Hello FaroukTechWorld, I want a quote for ${displayServiceName} on ${displayModelName} (from ₦${basePrice.toLocaleString()}).`
        : `Hello FaroukTechWorld, I want a quote for ${displayServiceName} on ${displayModelName}.`

  const waLink = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waQuoteMessage)}`

  return (
    <section className="bg-paper text-ink">
      <div className="ftw-container pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] gap-8 lg:gap-12 items-center">
          <div className="space-y-5 min-w-0">
            <h1 className="font-display font-bold text-[clamp(2.35rem,4.7vw,3.95rem)] leading-[1.03] tracking-[-0.03em] text-ink max-w-[16ch]">
              Precision phone &amp; gadget repair, trusted worldwide.
            </h1>

            <p className="text-ink-2 text-base sm:text-lg max-w-[48ch] leading-relaxed">
              Original OLED screens, batteries, Face ID, and precision hardware repairs. Walk in for 45-minute service at our Ibadan lab, or ship your device from anywhere in the world.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/quote" className="ftw-btn-primary">
                Get a repair quote
              </Link>
              <Link href="/pricing" className="ftw-btn-secondary">
                View repair prices
              </Link>
            </div>

            <dl className="grid grid-cols-3 gap-4 pt-5 border-t border-rule max-w-[460px]">
              <div>
                <dt className="text-xs sm:text-sm text-ink-muted">Devices restored</dt>
                <dd className="font-display text-xl sm:text-2xl font-bold text-ink tabular-nums mt-0.5">
                  10,000+
                </dd>
              </div>
              <div className="border-l border-rule pl-4">
                <dt className="text-xs sm:text-sm text-ink-muted">Google rating</dt>
                <dd className="font-display text-xl sm:text-2xl font-bold text-ink tabular-nums mt-0.5">
                  4.9 / 5
                </dd>
              </div>
              <div className="border-l border-rule pl-4">
                <dt className="text-xs sm:text-sm text-ink-muted">Diagnostics</dt>
                <dd className="font-display text-xl sm:text-2xl font-bold text-ink tabular-nums mt-0.5">
                  ₦0
                </dd>
              </div>
            </dl>
          </div>

          <figure className="min-w-0">
            <div className="rounded-[var(--radius-lg)] overflow-hidden border border-rule bg-paper-2 aspect-[4/3] lg:aspect-[16/13]">
              <img
                src="/images/hero.jpeg"
                alt="FaroukTechWorld building at Anjola House beside Gastab Filling Station, Iyana Sele, Mokola, Ibadan"
                width={1200}
                height={1600}
                className="w-full h-full object-cover object-[50%_20%]"
              />
            </div>
            <figcaption className="mt-2.5 text-sm text-ink-muted">
              Flagship lab at Anjola House, Mokola, Ibadan. Walk-ins Mon to Sat, 9 AM to 6 PM, plus mail-in repairs worldwide.
            </figcaption>
          </figure>
        </div>

        {/* Live Workshop Quote Bench */}
        <div
          id="instant-quote"
          className="scroll-mt-24 mt-8 sm:mt-10 rounded-[var(--radius-lg)] bg-paper-2 p-4 sm:p-5 space-y-3"
        >
          {loadError && (
            <div
              role="alert"
              className="rounded-[var(--radius-md)] bg-status-danger-soft text-status-danger px-4 py-2.5 text-sm font-medium flex flex-wrap items-center justify-between gap-3"
            >
              <span>{loadError}</span>
              <button
                type="button"
                onClick={loadServices}
                className="font-semibold underline underline-offset-4 hover:opacity-80"
              >
                Retry
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            <div className="md:col-span-4 min-w-0">
              <label
                htmlFor="hero-service"
                className="block text-sm font-medium text-ink-2 mb-1.5 tabular-nums"
              >
                Repair service{services.length > 0 ? ` (${services.length})` : ''}
              </label>
              <select
                id="hero-service"
                value={selectedServiceId}
                onChange={(e) => {
                  const nextId = e.target.value
                  setSelectedServiceId(nextId)
                  const nextSvc = services.find((s) => String(s.id) === nextId)
                  const nextRules = nextSvc?.priceRules || []
                  const nextModels =
                    nextRules.length > 0
                      ? nextRules
                      : allUniqueModels.map((model) => ({ id: model, model, price: 0 }))
                  const stillSupported = nextModels.find((r) => r.model === selectedModel)
                  if (stillSupported) {
                    setSelectedModel(stillSupported.model)
                  } else {
                    const firstPriced = nextModels.find((r) => r.price > 0) || nextModels[0]
                    setSelectedModel(firstPriced?.model || '')
                  }
                }}
                className="ftw-input w-full cursor-pointer font-medium"
              >
                {services.length === 0 ? (
                  <option value="">Loading services...</option>
                ) : (
                  services.map((s) => (
                    <option key={s.id} value={String(s.id)}>
                      {s.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="md:col-span-4 min-w-0">
              <label
                htmlFor="hero-model"
                className="block text-sm font-medium text-ink-2 mb-1.5 tabular-nums"
              >
                Device model{availableModels.length > 0 ? ` (${availableModels.length})` : ''}
              </label>
              <select
                id="hero-model"
                value={selectedRule?.model || selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                disabled={availableModels.length === 0}
                className="ftw-input w-full cursor-pointer font-medium"
              >
                {availableModels.length === 0 ? (
                  <option value="">Loading models...</option>
                ) : (
                  availableModels.map((r) => (
                    <option key={`${currentService?.id || 'svc'}-${r.id}`} value={r.model}>
                      {r.model}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="md:col-span-4 flex flex-wrap sm:flex-nowrap items-end justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm text-ink-muted">{priceLabel}</p>
                <p className="font-display text-2xl font-bold text-ink tabular-nums leading-tight mt-0.5">
                  {priceDisplay}
                </p>
              </div>

              <a
                href={waLink}
                target="_blank"
                rel="noreferrer"
                className="ftw-btn-field shrink-0 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Lock price</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
