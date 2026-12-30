'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import BrandMark from './BrandMark'

const NAV_LINKS = [
  { href: '/services', label: 'Services' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/locations', label: 'Locations' },
  { href: '/track-order', label: 'Track repair' },
  { href: '/about', label: 'About' },
]

export default function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header className="sticky top-0 z-[300] bg-paper-glass backdrop-blur-md border-b border-rule">
      <div className="ftw-container h-[72px] flex items-center justify-between gap-6">
        <Link
          href="/"
          aria-label="FaroukTechWorld home"
          className="inline-flex items-center min-h-[44px] shrink-0"
        >
          <BrandMark tone="light" />
        </Link>

        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`relative py-2 text-[15px] font-medium whitespace-nowrap transition-colors duration-150 ${
                  active ? 'text-accent' : 'text-ink-2 hover:text-ink'
                }`}
              >
                {link.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[2px] h-[2px] bg-accent"
                  />
                )}
              </Link>
            )
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Link
            href="/quote"
            className="ftw-btn-secondary !min-h-[40px] !px-4 !py-2 text-sm whitespace-nowrap"
          >
            Book repair
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-controls="mobile-nav-drawer"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-[var(--radius-md)] text-ink border border-rule bg-paper hover:bg-paper-2 transition-colors duration-150"
        >
          {open ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {open && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden bg-paper border-t border-rule px-5 py-4 space-y-1"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-rule">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname.startsWith(`${link.href}/`)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex items-center min-h-[48px] text-base font-medium transition-colors duration-150 ${
                    active ? 'text-accent' : 'text-ink hover:text-accent'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
          <div className="pt-3">
            <Link
              href="/quote"
              onClick={() => setOpen(false)}
              className="ftw-btn-primary w-full"
            >
              Book a repair
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
