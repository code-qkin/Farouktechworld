'use client'

import { useEffect } from 'react'
import Script from 'next/script'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

const AI_ENGINE_PATTERNS: { pattern: RegExp; name: string }[] = [
  { pattern: /(^|\.)chatgpt\.com$/i, name: 'ChatGPT' },
  { pattern: /(^|\.)chat\.openai\.com$/i, name: 'ChatGPT' },
  { pattern: /(^|\.)perplexity\.ai$/i, name: 'Perplexity' },
  { pattern: /(^|\.)claude\.ai$/i, name: 'Claude' },
  { pattern: /(^|\.)gemini\.google\.com$/i, name: 'Gemini' },
  { pattern: /(^|\.)bard\.google\.com$/i, name: 'Gemini' },
  { pattern: /(^|\.)copilot\.microsoft\.com$/i, name: 'Microsoft Copilot' },
  { pattern: /(^|\.)edgeservices\.bing\.com$/i, name: 'Microsoft Copilot' },
  { pattern: /(^|\.)meta\.ai$/i, name: 'Meta AI' },
  { pattern: /(^|\.)grok\.com$/i, name: 'Grok' },
  { pattern: /(^|\.)you\.com$/i, name: 'You.com' },
  { pattern: /(^|\.)chat\.deepseek\.com$/i, name: 'DeepSeek' },
]

const STORAGE_KEY = 'ftw_ai_attribution'

interface AiAttribution {
  engine: string
  referrer: string
  landingPage: string
}

function detectAiEngine(): AiAttribution | null {
  try {
    const rawRef = document.referrer || ''
    if (rawRef) {
      const host = new URL(rawRef).hostname
      const match = AI_ENGINE_PATTERNS.find((item) => item.pattern.test(host))
      if (match) {
        return {
          engine: match.name,
          referrer: host,
          landingPage: window.location.pathname,
        }
      }
    }

    const params = new URLSearchParams(window.location.search)
    const utmSource = (params.get('utm_source') || '').trim().toLowerCase()
    if (utmSource) {
      const utmMatch = AI_ENGINE_PATTERNS.find(
        (item) =>
          item.name.toLowerCase().replace(/\s+/g, '') === utmSource.replace(/\s+/g, '') ||
          item.pattern.test(utmSource)
      )
      if (utmMatch) {
        return {
          engine: utmMatch.name,
          referrer: `utm:${utmSource}`,
          landingPage: window.location.pathname,
        }
      }
    }
  } catch {
    return null
  }
  return null
}

function readStoredAttribution(): AiAttribution | null {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AiAttribution
    return parsed?.engine ? parsed : null
  } catch {
    return null
  }
}

export default function AiAnalyticsTracker() {
  const gaId = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '').trim()

  useEffect(() => {
    const detected = detectAiEngine()
    const existing = readStoredAttribution()

    if (detected && !existing) {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(detected))
      } catch {
        // ignore storage restrictions
      }
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'ai_referral_visit', {
          ai_engine: detected.engine,
          ai_referrer: detected.referrer,
          landing_page: detected.landingPage,
          page_title: document.title,
        })
      }
    }

    function handleClick(event: MouseEvent) {
      const target = event.target as HTMLElement | null
      const anchor = target?.closest('a')
      if (!anchor) return

      const attribution = readStoredAttribution()
      if (!attribution || typeof window.gtag !== 'function') return

      const href = anchor.getAttribute('href') || ''
      let actionType = ''
      if (href.includes('wa.me')) actionType = 'whatsapp_click'
      else if (href.startsWith('tel:')) actionType = 'phone_call_click'
      else if (href === '/quote' || href.startsWith('/quote?') || href.endsWith('/quote')) {
        actionType = 'quote_click'
      }

      if (actionType) {
        window.gtag('event', 'ai_referral_conversion', {
          ai_engine: attribution.engine,
          action_type: actionType,
          target_url: href,
          page_path: window.location.pathname,
        })
      }
    }

    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  if (!gaId) return null

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
        strategy="afterInteractive"
      />
      <Script id="ftw-ga4-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          gtag('config', ${JSON.stringify(gaId)}, { send_page_view: true });
        `}
      </Script>
    </>
  )
}
