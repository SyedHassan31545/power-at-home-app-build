import {
  Calculator,
  History,
  Plug,
  ReceiptText,
  ShieldCheck,
  Sun,
} from 'lucide-react'
import { Reveal } from '@/components/motion/reveal'
import { SplitText } from '@/components/motion/split-text'

const ITEMS = [
  {
    icon: Plug,
    title: 'Your appliances, your wattage',
    body: 'Daily kWh is watts × hours × quantity ÷ 1,000. Monthly figures multiply that by a 30-day month.',
  },
  {
    icon: ReceiptText,
    title: 'Progressive slabs, in order',
    body: 'Each rate applies only to the units that fall inside its slab. Fixed, per-unit and percentage charges are added as separate lines.',
  },
  {
    icon: History,
    title: 'Dated tariff versions',
    body: 'When rates change, add a new version. Saved estimates stay pinned to the version they were priced with.',
  },
  {
    icon: Sun,
    title: 'Conservative solar sizing',
    body: 'Only self-consumed units offset your bill. Exported units earn nothing, because no net metering is assumed.',
  },
  {
    icon: Calculator,
    title: 'Estimates, not bills',
    body: 'Every result shows its working so you can check it by hand — and compare it with the bill that arrives.',
  },
]

export function AssumptionsSection() {
  return (
    <section id="assumptions" className="scroll-mt-24 border-y border-border/70 bg-surface/60">
      <div className="mx-auto max-w-6xl px-5 py-18 sm:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.4fr] lg:gap-16">
          <Reveal>
            <div className="lg:sticky lg:top-24">
              <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                Straight answers
              </p>
              <h2 className="mt-3 font-display text-3xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance text-foreground sm:text-4xl">
                <SplitText text="What every estimate assumes" />
              </h2>
              <p className="mt-4 text-base leading-relaxed text-subtle">
                So you can check the arithmetic yourself — and know exactly what the app does
                not make up.
              </p>

              <div className="grain relative mt-7 overflow-hidden rounded-3xl bg-forest p-6 text-ivory">
                <span className="flex size-10 items-center justify-center rounded-xl bg-lime text-forest">
                  <ShieldCheck className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-lg font-semibold text-lime">
                  No invented numbers
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ivory/75">
                  Nothing is pre-filled with official tariffs, taxes, FPA/QTA adjustments or
                  live outage schedules. You enter what is on your bill; the app does the
                  arithmetic.
                </p>
              </div>
            </div>
          </Reveal>

          <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {ITEMS.map((item, index) => (
              <Reveal key={item.title} delay={(index % 2) * 70}>
                <li className="flex gap-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-primary ring-1 ring-foreground/10">
                    <item.icon className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-subtle">{item.body}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
