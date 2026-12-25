'use client'

import { motion } from 'motion/react'
import { usePrefersReducedMotion } from '@/components/motion/use-prefers-reduced-motion'
import {
  Check,
  Clock,
  Fan,
  Lightbulb,
  Plus,
  ReceiptText,
  Refrigerator,
  Snowflake,
  Sun,
  Users,
} from 'lucide-react'
import { Reveal } from '@/components/motion/reveal'
import { SplitText } from '@/components/motion/split-text'
import { SpotlightCard } from '@/components/motion/spotlight-card'
import { cn } from '@/lib/utils'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

const SAMPLE_SLABS = [
  { label: '0 – 100 units', rate: 22, amount: 2200, units: 100, color: 'bg-lime' },
  { label: '100 – 200 units', rate: 28, amount: 2800, units: 100, color: 'bg-brand-mint' },
  { label: '200 – 300 units', rate: 31, amount: 3100, units: 100, color: 'bg-chart-4' },
  { label: 'Above 300 · 125 units', rate: 42, amount: 5250, units: 125, color: 'bg-ivory' },
]
const SAMPLE_TOTAL_UNITS = 425

const APPLIANCE_TILES = [
  { icon: Snowflake, label: 'AC', value: '1,500 W', share: 64 },
  { icon: Refrigerator, label: 'Fridge', value: '150 W', share: 25 },
  { icon: Fan, label: 'Fans', value: '240 W', share: 8 },
  { icon: Lightbulb, label: 'Lights', value: '60 W', share: 3 },
]

const HOUSEHOLD_INITIALS = [
  { initials: 'SA', tone: 'bg-lime' },
  { initials: 'HK', tone: 'bg-brand-mint' },
  { initials: 'RA', tone: 'bg-brand-sky' },
]

const CARD_CLASS =
  'h-full rounded-3xl bg-card p-6 ring-1 ring-foreground/10 shadow-[0_22px_50px_-42px_rgba(13,42,37,0.55)] transition-shadow duration-300 hover:shadow-[0_30px_60px_-34px_rgba(13,42,37,0.45)]'

export function FeaturesSection() {
  const reduceMotion = usePrefersReducedMotion()

  return (
    <section id="features" className="relative scroll-mt-24">
      <div className="mx-auto max-w-6xl px-5 py-18 sm:px-8 lg:py-24">
        <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:gap-16">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              What&apos;s inside
            </p>
            <h2 className="mt-3 font-display text-3xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance text-foreground sm:text-4xl lg:text-[2.75rem]">
              <SplitText text="A bill calculator that shows its work" />
            </h2>
          </div>
          <Reveal delay={140}>
            <p className="max-w-md text-base leading-relaxed text-subtle">
              Most calculators guess a single rate. Real bills are progressive slabs, fixed
              charges and percentage levies stacked on top. Enter your slabs once and every
              estimate is built line by line.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Slab-accurate bill calculator */}
          <Reveal className="h-full md:col-span-2 lg:row-span-2">
            <SpotlightCard
              className="grain h-full rounded-3xl bg-forest p-6 text-ivory ring-1 ring-forest-deep/40 sm:p-7"
              spotlightColor="rgba(221, 241, 124, 0.14)"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-lime text-forest">
                  <ReceiptText className="size-4" aria-hidden="true" />
                </span>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-lime uppercase">
                  Slab-accurate
                </p>
              </div>
              <h3 className="mt-4 font-display text-2xl leading-tight font-semibold text-ivory sm:text-[1.7rem]">
                A bill calculator that shows its work
              </h3>
              <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-ivory/70">
                Progressive slabs, fixed charges, per-unit levies and percentage taxes —
                calculated the way your bill is actually built, with every line on screen.
              </p>

              <ul className="mt-4 flex flex-wrap gap-2">
                {['Fixed charges', 'Per-unit levies', 'Percentage taxes'].map((item) => (
                  <li
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full bg-ivory/[0.07] px-2.5 py-1 text-[11px] font-medium text-ivory/75 ring-1 ring-ivory/10"
                  >
                    <Check className="size-3 text-lime" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-5 flex flex-col rounded-2xl bg-forest-deep/60 p-5 ring-1 ring-ivory/10">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-ivory/50 uppercase">
                      Sample · 425 units
                    </p>
                    <span className="rounded-full bg-ivory/10 px-2.5 py-0.5 text-[11px] font-medium text-ivory/70">
                      Illustrative rates
                    </span>
                  </div>

                  <div className="mt-4 flex h-2.5 w-full gap-1">
                    {SAMPLE_SLABS.map((slab, index) => (
                      <motion.div
                        key={slab.label}
                        initial={{ opacity: 0, scaleX: 0 }}
                        whileInView={{ opacity: 1, scaleX: 1 }}
                        viewport={{ once: true, amount: 0.5 }}
                        transition={{
                          duration: reduceMotion ? 0 : 0.7,
                          delay: reduceMotion ? 0 : index * 0.1,
                          ease: EASE_OUT,
                        }}
                        style={{
                          width: `${(slab.units / SAMPLE_TOTAL_UNITS) * 100}%`,
                          transformOrigin: 'left center',
                        }}
                        className={cn('h-full rounded-full', slab.color)}
                      />
                    ))}
                  </div>
                </div>

                <ul className="mt-4">
                  {SAMPLE_SLABS.map((slab, index) => (
                    <motion.li
                      key={slab.label}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.5 }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.45,
                        delay: reduceMotion ? 0 : 0.12 + index * 0.07,
                        ease: EASE_OUT,
                      }}
                      className="flex items-baseline justify-between gap-4 border-b border-ivory/10 py-3 text-sm"
                    >
                      <span className="flex items-baseline gap-2.5 text-ivory/75">
                        <span
                          aria-hidden="true"
                          className={cn('size-2 shrink-0 self-center rounded-full', slab.color)}
                        />
                        <span>
                          {slab.label}
                          <span className="ml-2 text-xs text-ivory/45">@ Rs {slab.rate}</span>
                        </span>
                      </span>
                      <span className="tabular font-medium text-ivory">
                        {slab.amount.toLocaleString('en-US')}
                      </span>
                    </motion.li>
                  ))}
                </ul>

                <div className="mt-5 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-xs text-ivory/55">Energy charges · avg Rs 31.41</p>
                    <p className="mt-0.5 text-[11px] text-ivory/40">
                      Fixed, levies and taxes are added as separate lines in the app.
                    </p>
                  </div>
                  <p className="tabular shrink-0 font-display text-3xl leading-none font-semibold text-lime">
                    Rs 13,350
                  </p>
                </div>
              </div>

              <p className="mt-4 text-[11px] text-ivory/45">
                Illustrative rates. Add your own slabs and charges from your latest bill.
              </p>
            </SpotlightCard>
          </Reveal>

          {/* Solar payback */}
          <Reveal delay={90} className="h-full">
            <SpotlightCard
              className={CARD_CLASS}
              spotlightColor="rgba(35, 140, 120, 0.1)"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-mint text-primary">
                <Sun className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                Solar payback, sized honestly
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-subtle">
                Size a rooftop system from your monthly units and see the payback year — only
                self-consumed units offset the bill.
              </p>
              <div className="mt-auto pt-5">
                <div className="rounded-2xl bg-mint/70 p-4 ring-1 ring-primary/10">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-medium text-foreground">3.6 kW sample system</span>
                    <span className="rounded-full bg-forest px-2.5 py-1 text-[11px] font-semibold text-lime">
                      6.8 yr payback
                    </span>
                  </div>
                  <svg viewBox="0 0 240 96" className="mt-3 h-auto w-full" aria-hidden="true">
                    <line
                      x1="8"
                      y1="36"
                      x2="232"
                      y2="36"
                      stroke="var(--foreground)"
                      strokeOpacity={0.22}
                      strokeDasharray="4 5"
                      strokeWidth="1"
                    />
                    <motion.path
                      d="M 8 88 L 232 12 L 232 88 Z"
                      fill="var(--primary)"
                      fillOpacity={0.14}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{
                        delay: reduceMotion ? 0 : 0.45,
                        duration: reduceMotion ? 0 : 0.6,
                      }}
                    />
                    <motion.path
                      d="M 8 88 L 232 12"
                      fill="none"
                      stroke="var(--primary)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{ duration: reduceMotion ? 0 : 1.3, ease: EASE_OUT }}
                    />
                    <circle cx="160" cy="36" r="5" fill="#ddf17c" stroke="#173f38" strokeWidth="2" />
                    <line
                      x1="8"
                      y1="88"
                      x2="232"
                      y2="88"
                      stroke="var(--foreground)"
                      strokeOpacity={0.14}
                      strokeWidth="1"
                    />
                  </svg>
                  <div className="mt-1 flex justify-between text-[10px] text-subtle tabular">
                    <span>Today</span>
                    <span>Year 10</span>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Load-shedding planner */}
          <Reveal delay={150} className="h-full">
            <SpotlightCard className={CARD_CLASS} spotlightColor="rgba(35, 140, 120, 0.1)">
              <span className="flex size-10 items-center justify-center rounded-xl bg-forest text-lime">
                <Clock className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                Load-shedding planner
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-subtle">
                Keep your area&apos;s outage slots in one place and see the next cut at a glance,
                with tips to pre-cool rooms before power returns.
              </p>
              <div className="mt-auto pt-5">
                <div className="rounded-2xl bg-surface p-4 ring-1 ring-foreground/5">
                  <div className="flex items-center justify-between text-[11px] font-medium text-subtle">
                    <span>Sample evening timeline</span>
                    <span>Illustrative slots</span>
                  </div>
                  <div className="relative mt-3 h-2.5 overflow-hidden rounded-full bg-foreground/10">
                    <motion.span
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.7,
                        delay: reduceMotion ? 0 : 0.15,
                        ease: EASE_OUT,
                      }}
                      style={{ transformOrigin: 'left center' }}
                      className="absolute inset-y-0 left-[18%] w-[22%] rounded-full bg-primary"
                    />
                    <motion.span
                      initial={{ scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.7,
                        delay: reduceMotion ? 0 : 0.32,
                        ease: EASE_OUT,
                      }}
                      style={{ transformOrigin: 'left center' }}
                      className="absolute inset-y-0 left-[64%] w-[16%] rounded-full bg-chart-2"
                    />
                  </div>
                  <div className="tabular mt-2 flex justify-between text-[10px] text-subtle">
                    <span>12 PM</span>
                    <span>6 PM</span>
                    <span>10 PM</span>
                    <span>12 AM</span>
                  </div>
                  <p className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-foreground">
                    <span className="relative flex size-2">
                      <span className="pulse-ring absolute inline-flex size-full rounded-full bg-primary opacity-70" />
                      <span className="relative inline-flex size-2 rounded-full bg-primary" />
                    </span>
                    Next cut highlighted on your timeline
                  </p>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Appliance inventory */}
          <Reveal delay={60} className="h-full">
            <SpotlightCard className={CARD_CLASS} spotlightColor="rgba(35, 140, 120, 0.1)">
              <span className="flex size-10 items-center justify-center rounded-xl bg-sky text-foreground">
                <Snowflake className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                Appliance inventory
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-subtle">
                A shared list of every load in the house with its daily and monthly kWh — so
                &ldquo;where is the bill going?&rdquo; has a concrete answer.
              </p>
              <div className="mt-auto pt-5">
                <div className="grid grid-cols-4 gap-2">
                  {APPLIANCE_TILES.map((tile, index) => (
                    <motion.div
                      key={tile.label}
                      initial={{ opacity: 0, y: 8 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.6 }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.45,
                        delay: reduceMotion ? 0 : index * 0.06,
                        ease: EASE_OUT,
                      }}
                      className="rounded-xl bg-surface p-2.5 ring-1 ring-foreground/5"
                    >
                      <tile.icon className="size-4 text-primary" aria-hidden="true" />
                      <p className="mt-2 text-[11px] font-medium text-foreground">{tile.label}</p>
                      <p className="tabular text-[10px] text-subtle">{tile.value}</p>
                      <div className="mt-2 h-1 overflow-hidden rounded-full bg-foreground/10">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          viewport={{ once: true, amount: 0.6 }}
                          transition={{
                            duration: reduceMotion ? 0 : 0.6,
                            delay: reduceMotion ? 0 : 0.15 + index * 0.07,
                            ease: EASE_OUT,
                          }}
                          style={{ width: `${tile.share}%`, transformOrigin: 'left center' }}
                          className="h-full rounded-full bg-primary"
                        />
                      </div>
                    </motion.div>
                  ))}
                </div>
                <p className="mt-2.5 text-[11px] text-subtle">
                  Illustrative shares — your inventory replaces them.
                </p>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Household */}
          <Reveal delay={120} className="h-full">
            <SpotlightCard className={CARD_CLASS} spotlightColor="rgba(221, 241, 124, 0.22)">
              <span className="flex size-10 items-center justify-center rounded-xl bg-lime text-forest">
                <Users className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                One household, many members
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-subtle">
                Invite family with a code. Everyone logs usage against the same ledger, while
                only the owner manages membership.
              </p>
              <div className="mt-auto pt-5">
                <div className="rounded-2xl bg-surface p-4 ring-1 ring-foreground/5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex -space-x-2">
                      {HOUSEHOLD_INITIALS.map((member) => (
                        <span
                          key={member.initials}
                          className={cn(
                            'flex size-8 items-center justify-center rounded-full text-[10px] font-bold text-foreground ring-2 ring-surface',
                            member.tone,
                          )}
                        >
                          {member.initials}
                        </span>
                      ))}
                      <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-surface">
                        <Plus className="size-3.5" aria-hidden="true" />
                      </span>
                    </div>
                    <span className="rounded-full bg-mint px-2.5 py-1 text-[11px] font-semibold text-foreground">
                      Shared ledger
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-card px-3 py-2 ring-1 ring-foreground/8">
                    <span className="text-[10px] font-semibold tracking-wide text-subtle uppercase">
                      Invite code · sample
                    </span>
                    <span className="tabular text-sm font-semibold tracking-[0.18em] text-foreground">
                      PAH-7K2Q
                    </span>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>

          {/* Recommendations */}
          <Reveal delay={180} className="h-full md:col-span-2 lg:col-span-1">
            <SpotlightCard className={CARD_CLASS} spotlightColor="rgba(35, 140, 120, 0.1)">
              <span className="flex size-10 items-center justify-center rounded-xl bg-sky text-primary">
                <Lightbulb className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
                Recommendations with receipts
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-subtle">
                Every saving tip shows the arithmetic behind it — the wattage, the hours, the
                kWh and the rupees.
              </p>
              <div className="mt-auto pt-5">
                <div className="rounded-2xl bg-forest p-4 text-ivory">
                  <div className="flex items-start gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-lime text-forest">
                      <Lightbulb className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm leading-snug font-medium">
                        Swap one 100 W bulb for a 12 W LED
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-ivory/65">
                        88 W × 1 h × 30 days ÷ 1,000 = 2.64 kWh saved a month.
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2 border-t border-ivory/10 pt-3 text-[11px] text-ivory/55">
                    <Check className="size-3.5 text-lime" aria-hidden="true" />
                    Shows its working · sample tip
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
