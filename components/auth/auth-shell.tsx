import Link from 'next/link'
import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { BrandMark } from '@/components/shared/ui-bits'

const SAMPLE_LINES = [
  { label: '0 – 100 units', rate: '22.00', amount: '2,200' },
  { label: '101 – 200 units', rate: '28.00', amount: '2,800' },
  { label: '201 – 300 units', rate: '31.00', amount: '3,100' },
  { label: 'Above 300 · 150 units', rate: '42.00', amount: '6,300' },
]

const POINTS = [
  'Priced from your own tariff slabs',
  'No smart meter or hardware needed',
  'Share one household with your family',
]

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <main className="grid min-h-svh bg-background lg:grid-cols-[1fr_1.05fr]">
      <section className="flex flex-col px-6 py-7 sm:px-10 lg:px-16">
        <Link
          href="/"
          className="flex w-fit items-center gap-2.5 rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <BrandMark />
          <span className="font-display text-base font-semibold text-forest">
            Power at Home
          </span>
        </Link>

        <div className="flex flex-1 items-center py-10">
          <div className="w-full max-w-md">
            <h1 className="text-2xl font-semibold text-balance text-forest sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
            <div className="mt-7">{children}</div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Power at Home helps households in Pakistan understand and plan their electricity.
        </p>
      </section>

      <aside className="relative hidden overflow-hidden bg-forest p-10 text-ivory lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        />

        <div className="relative max-w-md">
          <p className="text-xs font-semibold tracking-[0.18em] text-lime uppercase">
            Household energy planner
          </p>
          <p className="mt-4 font-display text-3xl leading-tight font-semibold text-balance xl:text-4xl">
            Every unit has a source. Find yours before the bill does.
          </p>
        </div>

        <div className="relative my-10 max-w-md rounded-2xl bg-ivory/[0.06] p-5 ring-1 ring-ivory/15">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-xs font-semibold tracking-wide text-ivory/60 uppercase">
              Sample slab calculation
            </p>
            <p className="tabular text-xs text-ivory/60">450 units</p>
          </div>
          <ul className="mt-4 space-y-2.5">
            {SAMPLE_LINES.map((line) => (
              <li key={line.label} className="flex items-baseline justify-between gap-4 text-sm">
                <span className="text-ivory/75">
                  {line.label}
                  <span className="ml-2 text-xs text-ivory/45">@ {line.rate}</span>
                </span>
                <span className="tabular font-medium">{line.amount}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-baseline justify-between border-t border-ivory/15 pt-3">
            <span className="text-sm text-ivory/70">Energy charges</span>
            <span className="tabular font-display text-xl font-semibold text-lime">
              Rs 14,400
            </span>
          </div>
          <p className="mt-2 text-[11px] text-ivory/45">
            Illustrative rates. Your plans use the exact slabs from your bill.
          </p>
        </div>

        <ul className="relative flex flex-wrap gap-x-6 gap-y-2 text-sm text-ivory/75">
          {POINTS.map((point) => (
            <li key={point} className="flex items-center gap-2">
              <Check className="size-4 text-lime" aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      </aside>
    </main>
  )
}
