'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { ArrowDown, ArrowRight, Check, MousePointer2, Zap } from 'lucide-react'
import { CurrentBeams } from '@/components/motion/current-beams'
import { Magnetic } from '@/components/motion/magnetic'
import { SplitText } from '@/components/motion/split-text'
import { usePrefersReducedMotion } from '@/components/motion/use-prefers-reduced-motion'
import { HeroDemo } from '@/components/landing/hero-demo'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

const PROOF_POINTS = [
  'Priced from your own tariff',
  'No smart meter required',
  'Estimates you can check by hand',
]

export function LandingHero({
  primaryHref,
  primaryLabel,
}: {
  primaryHref: string
  primaryLabel: string
}) {
  const reduceMotion = usePrefersReducedMotion()

  const enter = (delay: number) => ({
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduceMotion ? 0 : 0.65,
      delay: reduceMotion ? 0 : delay,
      ease: EASE_OUT,
    },
  })

  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="line-grid absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_35%,black_35%,transparent_100%)]" />
        <CurrentBeams variant="light" className="opacity-70" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-background via-background/70 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent via-background/70 to-background" />
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-5 pt-12 pb-16 sm:px-8 sm:pt-16 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-12 lg:pt-20 lg:pb-24">
        <div className="min-w-0">
          <motion.div {...enter(0.05)}>
            <p className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-mint/80 px-3.5 py-1.5 text-xs font-semibold text-foreground backdrop-blur">
              <span className="relative flex size-2">
                <span className="pulse-ring absolute inline-flex size-full rounded-full bg-primary opacity-70" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
              </span>
              Built for slab tariffs, load shedding and rooftop solar
            </p>
          </motion.div>

          <h1 className="mt-6 font-display text-[2.3rem] leading-[0.98] font-semibold tracking-[-0.035em] text-foreground min-[400px]:text-[2.6rem] sm:text-6xl lg:text-[4.15rem]">
            <span className="block">
              <SplitText text="Know every unit." trigger="mount" delay={80} />
            </span>
            <span className="block text-primary">
              <SplitText text="Own every rupee." trigger="mount" delay={240} />
            </span>
          </h1>

          <motion.p
            {...enter(0.42)}
            className="mt-6 max-w-xl text-base leading-relaxed text-pretty text-subtle sm:text-lg"
          >
            Power at Home turns your appliances and your own tariff slabs into a bill you can
            see coming. Track what runs, calculate what it costs, plan around outages and judge
            solar with real numbers.
          </motion.p>

          <motion.div {...enter(0.52)} className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Magnetic>
              <Link
                href={primaryHref}
                className="group/hero-cta inline-flex h-12 items-center gap-2.5 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[0_18px_38px_-16px_rgba(31,125,107,0.9)] transition-all duration-200 hover:bg-primary-hover active:translate-y-px focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {primaryLabel}
                <span className="flex size-6 items-center justify-center rounded-full bg-white/15 transition-transform duration-200 group-hover/hero-cta:translate-x-0.5">
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </span>
              </Link>
            </Magnetic>
            <a
              href="#how-it-works"
              className="group/hero-secondary inline-flex h-12 items-center justify-center gap-2 rounded-full border border-foreground/12 bg-card/70 px-5 text-sm font-semibold text-foreground backdrop-blur transition-all duration-200 hover:border-primary/30 hover:bg-card active:translate-y-px focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <span className="flex size-6 items-center justify-center rounded-full bg-mint text-primary transition-transform duration-200 group-hover/hero-secondary:translate-y-0.5">
                <ArrowDown className="size-3.5" aria-hidden="true" />
              </span>
              See how it works
            </a>
          </motion.div>

          <motion.ul
            {...enter(0.64)}
            className="mt-8 flex flex-col gap-2.5 text-sm text-subtle sm:flex-row sm:flex-wrap sm:gap-x-6"
          >
            {PROOF_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-mint text-primary">
                  <Check className="size-3" aria-hidden="true" />
                </span>
                {point}
              </li>
            ))}
          </motion.ul>

          <motion.div
            {...enter(0.74)}
            className="mt-9 flex items-center gap-3 text-xs text-subtle"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-card text-primary ring-1 ring-foreground/10">
              <MousePointer2 className="size-4" aria-hidden="true" />
            </span>
            <p className="max-w-xs leading-relaxed">
              Try the preview: switch the AC off and watch the sample bill fall.
            </p>
            <Zap className="hidden size-4 text-primary sm:block" aria-hidden="true" />
          </motion.div>
        </div>

        <motion.div {...enter(0.28)} className="min-w-0">
          <HeroDemo />
        </motion.div>
      </div>
    </section>
  )
}
