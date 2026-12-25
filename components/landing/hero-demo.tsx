'use client'

import { useState, type ComponentType } from 'react'
import { motion } from 'motion/react'
import { usePrefersReducedMotion } from '@/components/motion/use-prefers-reduced-motion'
import { Droplet, Fan, ReceiptText, Refrigerator, Snowflake } from 'lucide-react'
import { AnimatedNumber } from '@/components/motion/animated-number'
import { TiltCard } from '@/components/motion/tilt-card'
import { cn } from '@/lib/utils'

interface SampleAppliance {
  id: string
  name: string
  detail: string
  watts: number
  hours: number
  icon: ComponentType<{ className?: string }>
  bar: string
}

// Illustrative sample only — the app uses each household's own appliances and tariff.
const SAMPLE_APPLIANCES: SampleAppliance[] = [
  {
    id: 'ac',
    name: 'Split AC · 1.5 ton',
    detail: '1,500 W × 6 h a day',
    watts: 1500,
    hours: 6,
    icon: Snowflake,
    bar: 'bg-primary',
  },
  {
    id: 'fridge',
    name: 'Refrigerator',
    detail: '150 W × 24 h a day',
    watts: 150,
    hours: 24,
    icon: Refrigerator,
    bar: 'bg-chart-2',
  },
  {
    id: 'fans',
    name: 'Fans & lights',
    detail: '240 W × 5 h a day',
    watts: 240,
    hours: 5,
    icon: Fan,
    bar: 'bg-chart-4',
  },
  {
    id: 'pump',
    name: 'Water pump',
    detail: '750 W × 0.5 h a day',
    watts: 750,
    hours: 0.5,
    icon: Droplet,
    bar: 'bg-chart-3',
  },
]

const SAMPLE_SLABS = [
  { upto: 100, rate: 22 },
  { upto: 200, rate: 28 },
  { upto: 300, rate: 31 },
  { upto: Number.POSITIVE_INFINITY, rate: 42 },
]

function monthlyKwh(appliance: SampleAppliance): number {
  return Math.round((appliance.watts * appliance.hours * 30) / 1000)
}

function sampleEnergyCharge(units: number): number {
  let remaining = units
  let previousCap = 0
  let total = 0
  for (const slab of SAMPLE_SLABS) {
    const unitsInSlab = Math.max(0, Math.min(remaining, slab.upto - previousCap))
    total += unitsInSlab * slab.rate
    remaining -= unitsInSlab
    previousCap = slab.upto
    if (remaining <= 0) break
  }
  return total
}

export function HeroDemo() {
  const reduceMotion = usePrefersReducedMotion()
  const [enabled, setEnabled] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(SAMPLE_APPLIANCES.map((appliance) => [appliance.id, true])),
  )

  const totalKwh = SAMPLE_APPLIANCES.reduce(
    (sum, appliance) => sum + (enabled[appliance.id] ? monthlyKwh(appliance) : 0),
    0,
  )
  const bill = sampleEnergyCharge(totalKwh)
  const averageRate = totalKwh > 0 ? bill / totalKwh : 0
  const spring = reduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 500, damping: 32 }
  const barTransition = { duration: reduceMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] as const }

  return (
    <figure className="relative mx-auto w-full max-w-xl">
      <TiltCard className="rounded-[2rem]">
        <div className="grain relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-forest to-forest-deep p-2.5 shadow-[0_44px_90px_-36px_rgba(13,42,37,0.65)] ring-1 ring-forest-deep/70">
          <div className="relative rounded-[1.6rem] bg-card p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-subtle uppercase">
                  Estimated monthly usage
                </p>
                <p className="tabular mt-1.5 font-display text-4xl leading-none font-semibold text-foreground sm:text-[2.6rem]">
                  <AnimatedNumber value={totalKwh} duration={1100} />
                  <span className="ml-1.5 text-base font-medium text-subtle">kWh</span>
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-mint px-2.5 py-1 text-[11px] font-semibold text-foreground ring-1 ring-primary/15">
                <span className="relative flex size-1.5">
                  <span className="pulse-ring absolute inline-flex size-full rounded-full bg-primary opacity-70" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-primary" />
                </span>
                Interactive sample
              </span>
            </div>

            <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl bg-forest px-4 py-3.5 text-ivory">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-ivory/55 uppercase">
                  <ReceiptText className="size-3.5 text-lime" aria-hidden="true" />
                  Projected sample bill
                </p>
                <p className="mt-1 text-xs leading-snug text-ivory/60">
                  {totalKwh > 0
                    ? `Energy charges · avg Rs ${averageRate.toFixed(2)} per unit`
                    : 'Switch something on to price your month'}
                </p>
              </div>
              <AnimatedNumber
                value={Math.round(bill)}
                prefix="Rs "
                className="tabular shrink-0 font-display text-2xl font-semibold text-lime"
              />
            </div>

            <div className="mt-5 flex items-baseline justify-between gap-3">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-subtle uppercase">
                What&apos;s running
              </p>
              <p className="text-[11px] text-subtle">Toggle a switch to see the bill move</p>
            </div>

            <ul className="mt-1.5 flex flex-col">
              {SAMPLE_APPLIANCES.map((appliance) => {
                const on = Boolean(enabled[appliance.id])
                const kwh = monthlyKwh(appliance)
                const share = totalKwh > 0 ? (kwh / totalKwh) * 100 : 0
                const Icon = appliance.icon
                return (
                  <li key={appliance.id} className="py-1">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      onClick={() =>
                        setEnabled((current) => ({
                          ...current,
                          [appliance.id]: !current[appliance.id],
                        }))
                      }
                      className="group flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors duration-200 hover:bg-surface focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      <span
                        className={cn(
                          'flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-300',
                          on ? 'bg-mint text-primary' : 'bg-surface text-subtle/60',
                        )}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            'block truncate text-sm font-medium transition-colors duration-300',
                            on ? 'text-foreground' : 'text-subtle',
                          )}
                        >
                          {appliance.name}
                        </span>
                        <span className="block text-xs text-subtle">{appliance.detail}</span>
                      </span>
                      <span
                        className={cn(
                          'tabular shrink-0 text-right text-xs font-semibold transition-opacity duration-300',
                          on ? 'text-foreground opacity-100' : 'text-subtle opacity-50',
                        )}
                      >
                        {kwh.toLocaleString('en-US')} kWh
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors duration-300',
                          on ? 'bg-primary' : 'bg-border',
                        )}
                      >
                        <motion.span
                          animate={{ x: on ? 16 : 0 }}
                          transition={spring}
                          className="size-4 rounded-full bg-white shadow-sm"
                        />
                      </span>
                    </button>
                    <div className="mx-2 mt-1 h-1 overflow-hidden rounded-full bg-surface">
                      <motion.span
                        animate={{ width: `${share}%`, opacity: on ? 1 : 0.2 }}
                        transition={barTransition}
                        className={cn('block h-full rounded-full', appliance.bar)}
                      />
                    </div>
                  </li>
                )
              })}
            </ul>

            <p className="mt-4 border-t border-border/70 pt-3 text-[11px] leading-relaxed text-subtle">
              Illustrative sample: 30-day month, sample slabs of Rs 22 / 28 / 31 / 42 per unit,
              no fixed charges or taxes. In the app, your own appliances and tariff replace these.
            </p>
          </div>
        </div>
      </TiltCard>
      <figcaption className="mt-4 text-center text-xs text-subtle">
        Interactive illustration with sample wattages and rates — not a quote.
      </figcaption>
    </figure>
  )
}
