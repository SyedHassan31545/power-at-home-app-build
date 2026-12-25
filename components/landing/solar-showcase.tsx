'use client'

import Link from 'next/link'
import { motion } from 'motion/react'
import { usePrefersReducedMotion } from '@/components/motion/use-prefers-reduced-motion'
import { ArrowRight } from 'lucide-react'
import { AnimatedNumber } from '@/components/motion/animated-number'
import { CurrentBeams } from '@/components/motion/current-beams'
import { Magnetic } from '@/components/motion/magnetic'
import { Reveal } from '@/components/motion/reveal'
import { SplitText } from '@/components/motion/split-text'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

function PaybackChart() {
  const reduceMotion = usePrefersReducedMotion()

  const draw = (delay: number, duration = 1.5) => ({
    initial: { pathLength: 0, opacity: 0 },
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true, amount: 0.4 },
    transition: {
      duration: reduceMotion ? 0 : duration,
      delay: reduceMotion ? 0 : delay,
      ease: EASE_OUT,
    },
  })

  const fade = (delay: number) => ({
    initial: { opacity: 0 },
    whileInView: { opacity: 1 },
    viewport: { once: true, amount: 0.4 },
    transition: { duration: reduceMotion ? 0 : 0.5, delay: reduceMotion ? 0 : delay },
  })

  return (
    <svg
      viewBox="0 0 520 250"
      role="img"
      aria-label="Sample chart: cumulative solar savings cross the installation cost line at about 6.8 years."
      className="h-auto w-full"
    >
      <defs>
        <linearGradient id="solar-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#7fe3c9" />
          <stop offset="100%" stopColor="#ddf17c" />
        </linearGradient>
        <linearGradient id="solar-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ddf17c" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#ddf17c" stopOpacity="0" />
        </linearGradient>
      </defs>

      {[45, 100, 155, 210].map((y) => (
        <line
          key={y}
          x1="40"
          y1={y}
          x2="500"
          y2={y}
          stroke="rgba(246, 250, 247, 0.07)"
          strokeWidth="1"
        />
      ))}

      <motion.path
        d="M 40 235 L 500 45 L 500 235 Z"
        fill="url(#solar-area)"
        {...fade(0.45)}
      />

      <motion.line
        x1="40"
        y1="106"
        x2="500"
        y2="106"
        stroke="#8fc9ee"
        strokeWidth="1.5"
        strokeDasharray="5 6"
        {...draw(0.15, 1.1)}
      />

      <motion.path
        d="M 40 235 L 500 45"
        fill="none"
        stroke="url(#solar-line)"
        strokeWidth="3"
        strokeLinecap="round"
        {...draw(0.1, 1.6)}
      />

      <motion.line
        x1="353"
        y1="106"
        x2="353"
        y2="235"
        stroke="#ddf17c"
        strokeOpacity="0.4"
        strokeWidth="1.5"
        strokeDasharray="3 5"
        {...fade(1.1)}
      />

      <motion.g {...fade(1.2)}>
        <circle
          cx="353"
          cy="106"
          r="12"
          fill="none"
          stroke="#ddf17c"
          strokeOpacity="0.35"
          className="pulse-ring"
          style={{ transformOrigin: '353px 106px' }}
        />
        <circle cx="353" cy="106" r="5.5" fill="#ddf17c" stroke="#0d2a25" strokeWidth="2" />
        <rect x="266" y="62" width="116" height="26" rx="13" fill="#ddf17c" />
        <text
          x="324"
          y="79"
          textAnchor="middle"
          fill="#173f38"
          fontSize="11"
          fontWeight="700"
        >
          Payback · 6.8 yrs
        </text>
      </motion.g>

      <motion.g {...fade(1.4)}>
        <circle cx="40" cy="235" r="3.5" fill="#7fe3c9" />
        <circle cx="500" cy="45" r="3.5" fill="#ddf17c" />
      </motion.g>

      <text x="472" y="36" textAnchor="end" fill="#ddf17c" fontSize="11" fontWeight="600">
        Cumulative savings
      </text>
      <text x="48" y="95" textAnchor="start" fill="#8fc9ee" fontSize="11" fontWeight="600">
        System cost
      </text>

      <line x1="40" y1="235" x2="500" y2="235" stroke="rgba(246, 250, 247, 0.18)" strokeWidth="1" />
      {[
        { x: 40, label: '0', anchor: 'start' as const },
        { x: 132, label: '2', anchor: 'middle' as const },
        { x: 224, label: '4', anchor: 'middle' as const },
        { x: 316, label: '6', anchor: 'middle' as const },
        { x: 408, label: '8', anchor: 'middle' as const },
        { x: 500, label: '10 yrs', anchor: 'end' as const },
      ].map((tick) => (
        <text
          key={tick.label}
          x={tick.x}
          y="249"
          textAnchor={tick.anchor}
          fill="rgba(246, 250, 247, 0.45)"
          fontSize="10"
        >
          {tick.label}
        </text>
      ))}
    </svg>
  )
}

export function SolarShowcase({
  primaryHref,
  signedIn,
}: {
  primaryHref: string
  signedIn: boolean
}) {
  return (
    <section
      id="solar"
      className="grain relative scroll-mt-24 overflow-hidden bg-forest text-ivory"
    >
      <div aria-hidden="true" className="absolute inset-0">
        <CurrentBeams variant="dark" className="opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-b from-forest via-forest/70 to-forest" />
      </div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-18 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:py-28">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-lime uppercase">
            Rooftop solar, without the sales pitch
          </p>
          <h2 className="mt-4 font-display text-3xl leading-[1.03] font-semibold tracking-[-0.03em] text-balance text-ivory sm:text-4xl lg:text-[3rem]">
            <SplitText text="Should you go solar?" />
            <br />
            <span className="text-lime">
              <SplitText text="Let the payback answer." delay={160} />
            </span>
          </h2>
          <Reveal delay={100}>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-ivory/70 sm:text-base">
              Enter your monthly units and bill, the system size you were quoted and the
              installation price. Power at Home shows generation, self-consumed units, monthly
              savings and the year you break even — with every assumption on screen so you can
              change it.
            </p>
          </Reveal>

          <Reveal delay={160}>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Magnetic>
                <Link
                  href={primaryHref}
                  className="group/solar inline-flex h-12 items-center gap-2 rounded-full bg-lime px-6 text-sm font-semibold text-forest transition-colors duration-200 hover:bg-ivory focus-visible:ring-3 focus-visible:ring-lime/50 focus-visible:outline-none"
                >
                  {signedIn ? 'Try the solar calculator' : 'Run your own numbers'}
                  <ArrowRight
                    className="size-4 transition-transform duration-200 group-hover/solar:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </Magnetic>
              <p className="max-w-[15rem] text-xs leading-relaxed text-ivory/50">
                No net metering assumed. Exported units are not credited.
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={120}>
          <div className="rounded-3xl bg-ivory/[0.06] p-5 ring-1 ring-ivory/12 backdrop-blur-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-ivory/50 uppercase">
                  Sample payback chart
                </p>
                <p className="mt-0.5 text-sm font-medium text-ivory">
                  Cumulative savings vs. one-time system cost
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-lime/15 px-2.5 py-1 text-[11px] font-medium text-lime">
                Illustrative
              </span>
            </div>

            <div className="mt-4">
              <PaybackChart />
            </div>

            <dl className="mt-5 grid grid-cols-3 gap-3 rounded-2xl bg-forest-deep/50 p-4 ring-1 ring-ivory/10">
              <div>
                <dt className="text-[10px] font-semibold tracking-wide text-ivory/50 uppercase">
                  System size
                </dt>
                <dd className="tabular mt-1 font-display text-lg font-semibold text-ivory sm:text-xl">
                  <AnimatedNumber value={3.6} decimals={1} />
                  <span className="ml-1 text-xs font-medium text-ivory/55">kW</span>
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold tracking-wide text-ivory/50 uppercase">
                  Monthly offset
                </dt>
                <dd className="tabular mt-1 font-display text-lg font-semibold text-ivory sm:text-xl">
                  <AnimatedNumber value={9800} prefix="Rs " />
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold tracking-wide text-ivory/50 uppercase">
                  Payback
                </dt>
                <dd className="tabular mt-1 font-display text-lg font-semibold text-lime sm:text-xl">
                  <AnimatedNumber value={6.8} decimals={1} />
                  <span className="ml-1 text-xs font-medium text-lime/70">yrs</span>
                </dd>
              </div>
            </dl>

            <p className="mt-3 text-[11px] leading-relaxed text-ivory/45">
              Sample output at 120 units per kW per month and 70% self-consumption. The calculator
              uses your own units, bill and quoted price.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
