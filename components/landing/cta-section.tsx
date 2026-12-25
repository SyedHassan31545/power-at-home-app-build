'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { CurrentBeams } from '@/components/motion/current-beams'
import { Magnetic } from '@/components/motion/magnetic'
import { Reveal } from '@/components/motion/reveal'
import { SplitText } from '@/components/motion/split-text'

export function CtaSection({
  primaryHref,
  primaryLabel,
  signedIn,
}: {
  primaryHref: string
  primaryLabel: string
  signedIn: boolean
}) {
  return (
    <section className="mx-auto max-w-6xl px-5 pt-16 pb-16 sm:px-8 lg:pt-24 lg:pb-24">
      <Reveal>
        <div className="grain relative overflow-hidden rounded-[2.5rem] bg-lime px-6 py-12 text-forest ring-1 ring-forest/10 sm:px-10 lg:px-14 lg:py-16">
          <div aria-hidden="true" className="absolute inset-0">
            <CurrentBeams variant="light" className="opacity-45" />
            <div className="line-grid-ink absolute inset-0 opacity-40 [mask-image:linear-gradient(to_right,transparent_30%,black)]" />
          </div>

          <div className="relative grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-end lg:gap-12">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-forest/65 uppercase">
                Ready when you are
              </p>
              <h2 className="mt-3 font-display text-3xl leading-[1.02] font-semibold tracking-[-0.03em] text-balance text-forest sm:text-4xl lg:text-5xl">
                <SplitText text="Start with one appliance." />
                <br />
                <span className="text-forest/70">
                  <SplitText text="Add the AC later." delay={160} />
                </span>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-forest/75 sm:text-base">
                A fridge and a fan are enough to see your first monthly estimate. Nothing is
                shared with anyone unless you invite them to your household.
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 lg:items-end">
              <Magnetic>
                <Link
                  href={primaryHref}
                  className="group/final-cta inline-flex h-12 items-center gap-2.5 rounded-full bg-forest px-6 text-sm font-semibold text-ivory shadow-[0_18px_36px_-18px_rgba(13,42,37,0.8)] transition-all duration-200 hover:bg-forest-deep active:translate-y-px focus-visible:ring-3 focus-visible:ring-forest/40 focus-visible:outline-none"
                >
                  {primaryLabel}
                  <span className="flex size-6 items-center justify-center rounded-full bg-lime text-forest transition-transform duration-200 group-hover/final-cta:translate-x-0.5">
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </Magnetic>
              {signedIn ? null : (
                <Link
                  href="/auth/login"
                  className="inline-flex h-11 items-center rounded-full border border-forest/15 bg-white/40 px-5 text-sm font-semibold text-forest backdrop-blur transition-colors duration-200 hover:bg-white/70 focus-visible:ring-3 focus-visible:ring-forest/30 focus-visible:outline-none"
                >
                  Sign in
                </Link>
              )}
              <p className="text-xs text-forest/65">Free to start · No smart meter needed</p>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
