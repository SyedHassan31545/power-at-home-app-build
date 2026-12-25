import Link from 'next/link'
import type { ReactNode } from 'react'
import { Check, ReceiptText } from 'lucide-react'
import { CurrentBeams } from '@/components/motion/current-beams'
import { BrandMark } from '@/components/shared/ui-bits'
import { ThemeToggle } from '@/components/theme/theme-toggle'

const SAMPLE_LINES = [
  { label: '0 – 100 units', rate: '22.00', amount: '2,200', width: '15.3%', color: 'bg-lime' },
  { label: '100 – 200 units', rate: '28.00', amount: '2,800', width: '19.4%', color: 'bg-brand-mint' },
  { label: '200 – 300 units', rate: '31.00', amount: '3,100', width: '21.5%', color: 'bg-chart-4' },
  { label: 'Above 300 · 150 units', rate: '42.00', amount: '6,300', width: '43.8%', color: 'bg-ivory' },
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
    <main className="relative grid min-h-svh bg-background lg:grid-cols-[1fr_1.05fr]">
      <section className="relative flex flex-col px-6 py-7 sm:px-10 lg:px-16">
        <div
          aria-hidden="true"
          className="line-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_80%_60%_at_0%_0%,black,transparent_70%)]"
        />
        <div className="relative flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex w-fit items-center gap-2.5 rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <BrandMark />
            <span className="font-display text-base font-semibold tracking-tight text-foreground">
              Power at Home
            </span>
          </Link>
          <ThemeToggle />
        </div>

        <div className="relative flex flex-1 items-center py-10">
          <div className="w-full max-w-md">
            <span
              aria-hidden="true"
              className="mb-4 block h-1 w-10 rounded-full bg-gradient-to-r from-primary to-lime"
            />
            <h1 className="text-[1.8rem] leading-tight font-semibold tracking-[-0.03em] text-balance text-foreground sm:text-[2.1rem]">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
            <div className="mt-7">{children}</div>
          </div>
        </div>

        <p className="relative text-xs text-muted-foreground">
          Power at Home helps households in Pakistan understand and plan their electricity.
        </p>
      </section>

      <aside className="grain relative hidden overflow-hidden bg-forest p-10 text-ivory lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div aria-hidden="true" className="absolute inset-0">
          <CurrentBeams variant="dark" className="opacity-80" />
          <div className="absolute inset-0 bg-gradient-to-br from-forest/75 via-forest/55 to-forest-deep/90" />
        </div>

        <div className="relative max-w-md">
          <p className="text-xs font-semibold tracking-[0.18em] text-lime uppercase">
            Household energy planner
          </p>
          <p className="mt-4 font-display text-3xl leading-[1.05] font-semibold tracking-[-0.03em] text-balance xl:text-[2.6rem]">
            Every unit has a source. Find yours before the bill does.
          </p>
        </div>

        <div className="relative my-10 max-w-md rounded-3xl bg-ivory/[0.07] p-5 ring-1 ring-ivory/15 backdrop-blur-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-ivory/60 uppercase">
              <ReceiptText className="size-3.5 text-lime" aria-hidden="true" />
              Sample slab calculation
            </p>
            <p className="tabular text-xs text-ivory/60">450 units</p>
          </div>

          <div aria-hidden="true" className="mt-4 flex h-2 w-full gap-1">
            {SAMPLE_LINES.map((line, index) => (
              <span
                key={line.label}
                className={`bar-grow h-full rounded-full ${line.color}`}
                style={{ width: line.width, animationDelay: `${160 + index * 90}ms` }}
              />
            ))}
          </div>

          <ul className="stagger-children mt-4 space-y-2.5">
            {SAMPLE_LINES.map((line) => (
              <li
                key={line.label}
                className="flex items-baseline justify-between gap-4 text-sm"
              >
                <span className="flex items-baseline gap-2.5 text-ivory/75">
                  <span
                    aria-hidden="true"
                    className={`size-2 shrink-0 self-center rounded-full ${line.color}`}
                  />
                  <span>
                    {line.label}
                    <span className="ml-2 text-xs text-ivory/45">@ {line.rate}</span>
                  </span>
                </span>
                <span className="tabular font-medium">{line.amount}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-baseline justify-between border-t border-ivory/15 pt-3">
            <span className="text-sm text-ivory/70">Energy charges</span>
            <span className="tabular font-display text-2xl font-semibold text-lime">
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
