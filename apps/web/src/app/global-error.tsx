'use client'

import { useEffect } from 'react'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="en">
      <body
        style={{
          backgroundColor: '#FAF7F2',
          color: '#1D1419',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
        }}
      >
        <div style={{ maxWidth: '520px', width: '100%' }}>
          <p style={{ fontSize: '14px', fontWeight: 600, color: '#992A2A', marginBottom: '12px' }}>
            Application error
          </p>
          <h1 style={{ fontSize: '36px', lineHeight: 1.1, margin: '0 0 16px' }}>
            Something went wrong.
          </h1>
          <p style={{ fontSize: '16px', lineHeight: 1.6, color: '#4B3E44', margin: '0 0 24px' }}>
            We hit an unexpected problem loading FaroukTechWorld. You can try again or contact our workshop directly.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => reset()}
              style={{
                backgroundColor: '#7A1E4E',
                color: '#FAF7F2',
                border: 'none',
                borderRadius: '10px',
                padding: '12px 20px',
                fontSize: '15px',
                fontWeight: 600,
                cursor: 'pointer',
                minHeight: '46px',
              }}
            >
              Try again
            </button>
            <a
              href="tel:+2348095115931"
              style={{
                color: '#1D1419',
                border: '1px solid #D9D0C7',
                borderRadius: '10px',
                padding: '12px 20px',
                fontSize: '15px',
                fontWeight: 600,
                textDecoration: 'none',
                minHeight: '22px',
              }}
            >
              Call +234 809 511 5931
            </a>
          </div>
          <p style={{ marginTop: '18px', fontSize: '14px', color: '#4B3E44' }}>
            Need urgent help?{' '}
            <a
              href="https://wa.me/2348095115931"
              target="_blank"
              rel="noreferrer"
              style={{ color: '#7A1E4E', fontWeight: 600 }}
            >
              Message us on WhatsApp
            </a>
            .
          </p>
        </div>
      </body>
    </html>
  )
}
