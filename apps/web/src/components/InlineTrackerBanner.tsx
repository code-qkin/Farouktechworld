'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function InlineTrackerBanner() {
  const router = useRouter()
  const [ticket, setTicket] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const clean = ticket.trim().toUpperCase()
    router.push(clean ? `/track-order?ticket=${encodeURIComponent(clean)}` : '/track-order')
  }

  return (
    <section className="py-16 sm:py-20 bg-field text-field-ink">
      <div className="ftw-container flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3 max-w-xl">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-field-ink">
            Track your repair in real time.
          </h2>
          <p className="text-[15px] sm:text-base text-field-muted leading-relaxed">
            Enter your receipt ticket ID, such as{' '}
            <code className="font-mono text-field-ink underline decoration-rule-dark underline-offset-4">
              FTW-202612-A1B2
            </code>
            , to view diagnostic updates and pickup readiness.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="w-full lg:w-auto lg:min-w-[420px]">
          <label
            htmlFor="home-ticket-input"
            className="block text-sm font-medium text-field-muted mb-2"
          >
            Receipt ticket ID
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="home-ticket-input"
              type="text"
              value={ticket}
              onChange={(e) => setTicket(e.target.value)}
              placeholder="FTW-202612-A1B2"
              className="flex-1 min-h-[48px] rounded-[var(--radius-md)] bg-field-elevated border border-rule-dark px-4 py-2.5 font-mono text-base text-field-ink placeholder:text-field-muted/70 transition-colors duration-150 hover:border-field-muted"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center min-h-[48px] px-6 py-2.5 rounded-[var(--radius-md)] bg-paper text-ink text-[15px] font-semibold hover:bg-paper-2 transition-colors duration-150 shrink-0"
            >
              Check status
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
