'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { ArrowRight, Menu, X } from 'lucide-react'
import { BrandMark } from '@/components/shared/ui-bits'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { cn } from '@/lib/utils'

const SECTION_LINKS = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#features', label: 'Features' },
  { href: '#assumptions', label: 'Assumptions' },
  { href: '#solar', label: 'Solar' },
]

export function LandingHeader({
  signedIn,
  primaryHref,
}: {
  signedIn: boolean
  primaryHref: string
}) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (latest) => {
    setScrolled(latest > 12)
  })

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <div className="relative mx-auto max-w-6xl">
        <div
          className={cn(
            'flex h-14 items-center justify-between gap-2 rounded-2xl px-3 transition-all duration-300 sm:gap-3 sm:px-5',
            scrolled
              ? 'bg-background/85 shadow-[0_20px_45px_-28px_rgba(13,42,37,0.45)] ring-1 ring-foreground/10 backdrop-blur-xl'
              : 'bg-transparent ring-1 ring-transparent',
          )}
        >
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 rounded-xl focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none sm:gap-2.5"
          >
            <BrandMark className="size-8" />
            <span className="font-display text-[15px] font-semibold tracking-tight whitespace-nowrap text-foreground sm:text-base">
              Power at Home
            </span>
          </Link>

          <nav
            aria-label="Main"
            className="hidden items-center gap-7 text-sm font-medium text-subtle md:flex"
          >
            {SECTION_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[2px] after:origin-left after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform after:duration-300 hover:text-foreground hover:after:scale-x-100 focus-visible:rounded focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            {signedIn ? null : (
              <Link
                href="/auth/login"
                className="hidden rounded-full px-3.5 py-2 text-sm font-medium text-foreground transition-colors duration-200 hover:bg-mint sm:inline-flex"
              >
                Sign in
              </Link>
            )}
            <Link
              href={primaryHref}
              className="group/cta inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-3.5 text-[13px] font-semibold whitespace-nowrap text-primary-foreground shadow-[0_10px_24px_-12px_rgba(31,125,107,0.8)] transition-all duration-200 hover:bg-primary-hover active:translate-y-px focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:px-4 sm:text-sm"
            >
              {signedIn ? 'Dashboard' : 'Get started'}
              <ArrowRight
                className="hidden size-3.5 transition-transform duration-200 group-hover/cta:translate-x-0.5 sm:block"
                aria-hidden="true"
              />
            </Link>
            <button
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="landing-mobile-nav"
              onClick={() => setOpen((value) => !value)}
              className="inline-flex size-9 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-mint focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none md:hidden"
            >
              {open ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open ? (
            <motion.nav
              id="landing-mobile-nav"
              aria-label="Sections"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-full z-50 mt-2 origin-top rounded-2xl bg-card p-2 shadow-[0_28px_60px_-26px_rgba(13,42,37,0.4)] ring-1 ring-foreground/10 md:hidden"
            >
              {SECTION_LINKS.map((link, index) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 + index * 0.035, duration: 0.25 }}
                  className="block rounded-xl px-3.5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-mint"
                >
                  {link.label}
                </motion.a>
              ))}
              {signedIn ? null : (
                <Link
                  href="/auth/login"
                  onClick={() => setOpen(false)}
                  className="mt-1 block rounded-xl border-t border-border/70 px-3.5 py-3 text-sm font-medium text-foreground transition-colors hover:bg-mint sm:hidden"
                >
                  Sign in
                </Link>
              )}
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  )
}
