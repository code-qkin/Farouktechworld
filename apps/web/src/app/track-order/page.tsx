'use client'

import { useEffect, useState } from 'react'
import { CheckCircle2, Clock } from 'lucide-react'
import { trackOrderByTicketId, TrackedTicket } from '@/lib/publicApi'
import { MOCK_TRACKING_TICKETS } from '@/lib/mockData'

export default function TrackOrderPage() {
  const [ticketInput, setTicketInput] = useState('FTW-202612-A1B2')
  const [result, setResult] = useState<TrackedTicket | null>(MOCK_TRACKING_TICKETS['FTW-202612-A1B2'])
  const [loading, setLoading] = useState(false)
  const [notFound, setNotFound] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [lookupError, setLookupError] = useState<string | null>(null)

  async function lookup(raw: string) {
    const cleaned = raw.trim().toUpperCase()
    if (!cleaned) {
      setValidationError('Enter your receipt ticket ID first.')
      setNotFound(false)
      setLookupError(null)
      return
    }
    setValidationError(null)
    setLookupError(null)
    setLoading(true)
    setNotFound(false)
    try {
      const found = await trackOrderByTicketId(cleaned)
      const resolved = found || MOCK_TRACKING_TICKETS[cleaned] || null
      if (resolved) {
        setResult(resolved)
        setNotFound(false)
      } else {
        setResult(null)
        setNotFound(true)
      }
    } catch {
      setResult(null)
      setLookupError('We could not check your ticket status right now. Try again or call +234 809 511 5931.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const t = params.get('ticket')
    if (t) {
      setTicketInput(t.toUpperCase())
      lookup(t)
    }
  }, [])

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    lookup(ticketInput)
  }

  return (
    <div className="bg-paper text-ink py-14 sm:py-20">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-8">
        <div className="space-y-2.5 pb-6 border-b border-rule">
          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-ink">
            Track your repair
          </h1>
          <p className="text-base text-ink-2">
            Enter your receipt ticket ID to view progress and pickup readiness.{' '}
            <button
              type="button"
              onClick={() => {
                setTicketInput('FTW-202612-A1B2')
                lookup('FTW-202612-A1B2')
              }}
              className="font-semibold text-accent underline underline-offset-4 hover:text-accent-hover transition-colors duration-150"
            >
              Try sample ticket FTW-202612-A1B2
            </button>
          </p>
        </div>

        <form onSubmit={handleSearch} className="space-y-2">
          <label htmlFor="ticket-id" className="block text-sm font-semibold text-ink">
            Receipt ticket ID
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="ticket-id"
              type="text"
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value)}
              placeholder="FTW-202612-A1B2"
              className="ftw-input flex-1 font-mono"
            />
            <button
              type="submit"
              disabled={loading}
              className="ftw-btn-primary shrink-0"
            >
              {loading ? 'Checking...' : 'Check status'}
            </button>
          </div>
        </form>

        {validationError && (
          <div
            role="alert"
            className="rounded-[var(--radius-md)] bg-status-warning-soft text-status-warning p-4 text-sm font-medium"
          >
            {validationError}
          </div>
        )}

        {lookupError && (
          <div
            role="alert"
            className="rounded-[var(--radius-md)] bg-status-danger-soft text-status-danger p-4 text-sm font-medium"
          >
            {lookupError}
          </div>
        )}

        {notFound && (
          <div
            role="alert"
            className="rounded-[var(--radius-md)] bg-status-danger-soft text-status-danger p-4 text-sm font-medium"
          >
            No repair ticket matched that ID. Check the code on your receipt or call +234 809 511 5931.
          </div>
        )}

        {result && (
          <section className="rounded-[var(--radius-lg)] bg-paper-2 p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-rule">
              <div className="space-y-1">
                <p className="font-mono text-sm font-medium text-ink-muted">
                  {result.ticketId}
                </p>
                <h2 className="font-display font-bold text-2xl text-ink">
                  {result.device}
                </h2>
                <p className="text-sm text-ink-2">
                  Customer: {result.customer}, updated {result.updatedAt}
                </p>
              </div>
              <span
                className={`px-3 py-1.5 rounded-[var(--radius-sm)] text-sm font-semibold ${
                  result.status.toLowerCase().includes('ready') ||
                  result.status.toLowerCase().includes('completed')
                    ? 'bg-status-success-soft text-status-success'
                    : 'bg-status-warning-soft text-status-warning'
                }`}
              >
                {result.status}
              </span>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-ink">Repair progress</h3>
              <ol className="divide-y divide-rule border-y border-rule">
                {result.steps.map((step, idx) => {
                  const done = step.status === 'Completed' || step.status === 'Done'
                  return (
                    <li
                      key={`${step.label}-${idx}`}
                      className="py-3.5 flex items-center justify-between gap-4"
                    >
                      <span className="text-[15px] font-medium text-ink flex items-center gap-2.5">
                        {done ? (
                          <CheckCircle2
                            className="w-4 h-4 text-status-success shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <Clock
                            className="w-4 h-4 text-status-warning shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        {step.label}
                      </span>
                      <span className="text-sm font-semibold text-ink-2 shrink-0">
                        {step.status}
                      </span>
                    </li>
                  )
                })}
              </ol>
            </div>

            <dl className="grid grid-cols-3 gap-4 pt-2">
              <div>
                <dt className="text-sm text-ink-muted">Total</dt>
                <dd className="font-display text-xl font-bold text-ink tabular-nums mt-0.5">
                  ₦{result.totalCost.toLocaleString()}
                </dd>
              </div>
              <div className="border-l border-rule pl-4">
                <dt className="text-sm text-ink-muted">Paid</dt>
                <dd className="font-display text-xl font-bold text-status-success tabular-nums mt-0.5">
                  ₦{result.amountPaid.toLocaleString()}
                </dd>
              </div>
              <div className="border-l border-rule pl-4">
                <dt className="text-sm text-ink-muted">Balance</dt>
                <dd className="font-display text-xl font-bold text-ink tabular-nums mt-0.5">
                  ₦{result.balance.toLocaleString()}
                </dd>
              </div>
            </dl>
          </section>
        )}
      </div>
    </div>
  )
}
