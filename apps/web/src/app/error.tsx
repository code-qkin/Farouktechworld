'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { getWhatsAppUrl } from '@/lib/seo'

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  const waUrl = getWhatsAppUrl(
    'Hello FaroukTechWorld, I ran into a technical error on your website and need repair help.'
  )

  return (
    <div className="bg-paper text-ink py-20 sm:py-28">
      <div className="ftw-container max-w-2xl space-y-6">
        <p className="font-mono text-sm font-medium text-status-danger">Error</p>
        <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-ink">
          Something went wrong.
        </h1>
        <p className="text-base sm:text-lg text-ink-2 leading-relaxed">
          We could not load this page right now. Try reloading, or reach our technicians directly on WhatsApp.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="ftw-btn-primary"
          >
            Try again
          </button>
          <Link href="/" className="ftw-btn-secondary">
            Return home
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 min-h-[46px] px-3 text-[15px] font-semibold text-accent underline underline-offset-4 hover:text-accent-hover transition-colors duration-150"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>WhatsApp support</span>
          </a>
        </div>
      </div>
    </div>
  )
}
