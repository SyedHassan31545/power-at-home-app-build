'use client'

import { useRef } from 'react'
import { motion, useScroll, useSpring } from 'motion/react'
import { ChartNoAxesColumn, Plug, ReceiptText } from 'lucide-react'
import { Reveal } from '@/components/motion/reveal'
import { SplitText } from '@/components/motion/split-text'
import { SpotlightCard } from '@/components/motion/spotlight-card'
import { usePrefersReducedMotion } from '@/components/motion/use-prefers-reduced-motion'

const STEPS = [
  {
    number: '01',
    icon: Plug,
    title: 'List what runs in your home',
    body: 'Add each appliance with its wattage and typical daily hours. The estimate starts working immediately — no meter required.',
  },
  {
    number: '02',
    icon: ReceiptText,
    title: 'Enter your tariff slabs',
    body: 'Copy the slabs and fixed charges from your bill once. When the utility revises rates, add a new dated version instead of overwriting history.',
  },
  {
    number: '03',
    icon: ChartNoAxesColumn,
    title: 'Plan the next bill',
    body: 'See the full slab-by-slab breakdown, the appliances driving it, solar payback for your usage, and what to trim before the meter reads.',
  },
]

export function HowItWorksSection() {
  const trackRef = useRef<HTMLDivElement>(null)
  const reduceMotion = usePrefersReducedMotion()
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 78%', 'end 58%'],
  })
  const progress = useSpring(scrollYProgress, { stiffness: 130, damping: 28, mass: 0.4 })

  return (
    <section
      id="how-it-works"
      className="relative scroll-mt-24 border-y border-border/70 bg-surface/60"
    >
      <div className="mx-auto max-w-6xl px-5 py-18 sm:px-8 lg:py-24">
        <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:gap-16">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              How it works
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance text-foreground sm:text-4xl lg:text-[2.75rem]">
              <SplitText text="Three inputs." />
              <br />
              <span className="text-primary">
                <SplitText text="A bill you can argue with." delay={140} />
              </span>
            </h2>
          </div>
          <Reveal delay={120}>
            <p className="max-w-md text-base leading-relaxed text-subtle">
              No smart meter, no sensors and no guessed averages. You bring the appliance list and
              the slabs printed on your bill; Power at Home does the arithmetic in the open.
            </p>
          </Reveal>
        </div>

        <div ref={trackRef} className="relative mt-12">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 hidden h-[2px] overflow-hidden rounded-full bg-foreground/10 md:block"
          >
            <motion.div
              style={{ scaleX: reduceMotion ? 1 : progress }}
              className="h-full origin-left rounded-full bg-gradient-to-r from-primary via-teal to-lime"
            />
          </div>

          <ol className="grid gap-4 md:grid-cols-3 md:gap-6">
            {STEPS.map((step, index) => (
              <Reveal key={step.number} delay={index * 90} className="h-full">
                <li className="relative h-full pt-7 md:pt-8">
                  <span
                    aria-hidden="true"
                    className="absolute top-0 left-7 hidden size-3 -translate-y-1/2 items-center justify-center rounded-full border-2 border-surface bg-primary md:flex"
                  />
                  <SpotlightCard
                    className="h-full rounded-3xl bg-card p-6 ring-1 ring-foreground/10 shadow-[0_22px_50px_-38px_rgba(13,42,37,0.5)] transition-shadow duration-300 hover:shadow-[0_30px_60px_-34px_rgba(13,42,37,0.45)]"
                    spotlightColor="rgba(35, 140, 120, 0.1)"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span className="flex size-11 items-center justify-center rounded-2xl bg-forest text-lime shadow-[0_10px_22px_-12px_rgba(13,42,37,0.8)]">
                        <step.icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="font-display text-4xl leading-none font-semibold text-foreground/10">
                        {step.number}
                      </span>
                    </div>
                    <p className="mt-5 text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">
                      Step {Number(step.number)}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-semibold text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-subtle">{step.body}</p>
                  </SpotlightCard>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
