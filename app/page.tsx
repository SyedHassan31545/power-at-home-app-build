import Link from 'next/link'
import {
  ArrowRight,
  Check,
  Clock,
  Lightbulb,
  Plug,
  ReceiptText,
  Sun,
  Users,
} from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { BrandMark } from '@/components/shared/ui-bits'
import { createClient } from '@/lib/supabase/server'
import { cn } from '@/lib/utils'

const SAMPLE_LOADS = [
  { name: 'Split AC · 1.5 ton', detail: '1,500 W · 6 h a day', share: 64 },
  { name: 'Refrigerator', detail: '150 W · always on', share: 25 },
  { name: 'Fans and lights', detail: '240 W · 5 h a day', share: 8 },
  { name: 'Water pump', detail: '750 W · 30 min a day', share: 3 },
]

const SAMPLE_SLABS = [
  { range: '0 – 100', rate: '22.00', amount: '2,200' },
  { range: '101 – 200', rate: '28.00', amount: '2,800' },
  { range: '201 – 300', rate: '31.00', amount: '3,100' },
  { range: 'Above 300 · 125 units', rate: '42.00', amount: '5,250' },
]

const STEPS = [
  {
    number: '01',
    title: 'List what runs in your home',
    body: 'Add each appliance with its wattage and typical daily hours. The estimate starts working immediately — no meter required.',
  },
  {
    number: '02',
    title: 'Enter your tariff slabs',
    body: 'Copy the slabs and fixed charges from your bill once. When the utility revises rates, add a new dated version instead of overwriting history.',
  },
  {
    number: '03',
    title: 'Plan the next bill',
    body: 'See the full slab-by-slab breakdown, the appliances driving it, solar payback for your usage, and what to trim before the meter reads.',
  },
]

const FEATURES = [
  {
    icon: ReceiptText,
    title: 'Slab-accurate bill calculator',
    body: 'Progressive slabs, fixed charges, per-unit levies and percentage taxes — calculated the way your bill is actually built, with every line shown.',
  },
  {
    icon: Sun,
    title: 'Solar payback estimator',
    body: 'Size a rooftop system from your monthly units, set your own self-consumption and installation cost, and see the payback year.',
  },
  {
    icon: Clock,
    title: 'Load-shedding planner',
    body: 'Keep your area’s outage slots in one place and see the next cut at a glance, with tips to pre-cool rooms before power returns.',
  },
  {
    icon: Plug,
    title: 'Appliance inventory',
    body: 'A shared list of every load in the house with its daily and monthly kWh, so “where is the bill going?” has a concrete answer.',
  },
  {
    icon: Users,
    title: 'One household, many members',
    body: 'Invite family with a code. Everyone logs usage and adds appliances to the same ledger, while only the owner manages membership.',
  },
  {
    icon: Lightbulb,
    title: 'Transparent recommendations',
    body: 'Every saving tip shows the arithmetic behind it — the wattage, the hours, the kWh and the rupees — and says when data is missing.',
  },
]

const EXPERTS = [
  'Priced from your own tariff — no guessed rates',
  'Works with your current bill and meter',
  'Estimates you can check by hand',
]

export default async function LandingPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const primaryHref = user ? '/app' : '/auth/signup'
  const primaryLabel = user ? 'Open dashboard' : 'Start tracking free'

  return (
    <div className="min-h-svh bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandMark />
            <span className="font-display text-base font-semibold text-forest">
              Power at Home
            </span>
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-7 text-sm font-medium text-subtle md:flex">
            <a href="#how-it-works" className="transition-colors hover:text-forest">
              How it works
            </a>
            <a href="#features" className="transition-colors hover:text-forest">
              Features
            </a>
            <a href="#solar" className="transition-colors hover:text-forest">
              Solar
            </a>
          </nav>
          <div className="flex items-center gap-2">
            {user ? null : (
              <Link
                href="/auth/login"
                className="hidden rounded-lg px-3 py-2 text-sm font-medium text-forest transition-colors hover:bg-mint sm:inline-flex"
              >
                Sign in
              </Link>
            )}
            <Link
              href={primaryHref}
              className={buttonVariants({
                size: 'lg',
                className: 'h-9 rounded-lg px-4 font-semibold',
              })}
            >
              {user ? 'Dashboard' : 'Get started'}
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-14 pb-16 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-20 lg:pb-24">
          <div className="rise-in">
            <p className="inline-flex items-center gap-2 rounded-full bg-mint px-3 py-1 text-xs font-semibold tracking-wide text-forest">
              Built for slab tariffs, load shedding and rooftop solar
            </p>
            <h1 className="mt-5 font-display text-4xl leading-[1.05] font-semibold text-balance text-forest sm:text-5xl lg:text-6xl">
              Know every unit.
              <br />
              Own every rupee.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-subtle sm:text-lg">
              Power at Home turns your appliances and your own tariff slabs into a bill you
              can see coming. Track what runs, calculate what it costs, plan around outages
              and judge solar with real numbers.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={primaryHref}
                className={buttonVariants({
                  size: 'lg',
                  className: 'h-12 gap-2 rounded-xl px-6 text-sm font-semibold',
                })}
              >
                {primaryLabel}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <a
                href="#how-it-works"
                className={buttonVariants({
                  variant: 'outline',
                  size: 'lg',
                  className: 'h-12 rounded-xl border-border bg-card px-6 text-sm font-semibold',
                })}
              >
                See how it works
              </a>
            </div>
            <ul className="mt-8 flex flex-col gap-2.5 text-sm text-subtle sm:flex-row sm:flex-wrap sm:gap-x-6">
              {EXPERTS.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <span className="flex size-5 items-center justify-center rounded-full bg-mint text-primary">
                    <Check className="size-3" aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative rise-in [animation-delay:120ms]">
            <div className="rounded-3xl bg-forest p-3 shadow-xl shadow-forest/15 sm:p-4">
              <div className="rounded-2xl bg-card p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-subtle">
                      Estimated monthly usage
                    </p>
                    <p className="tabular mt-1 font-display text-4xl font-semibold text-forest">
                      425
                      <span className="ml-1.5 text-base font-medium text-subtle">kWh</span>
                    </p>
                  </div>
                  <span className="rounded-full bg-lime px-2.5 py-1 text-[11px] font-semibold text-forest">
                    Sample household
                  </span>
                </div>

                <div className="mt-5 flex items-baseline justify-between rounded-xl bg-surface px-4 py-3">
                  <span className="text-sm text-subtle">Projected bill</span>
                  <span className="tabular font-display text-xl font-semibold text-forest">
                    Rs 13,750
                  </span>
                </div>

                <ul className="mt-5 space-y-3.5">
                  {SAMPLE_LOADS.map((load) => (
                    <li key={load.name}>
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="font-medium text-forest">{load.name}</span>
                        <span className="tabular text-xs text-subtle">{load.share}%</span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          className={cn(
                            'h-full rounded-full',
                            load.share > 50 ? 'bg-primary' : load.share > 20 ? 'bg-forest' : 'bg-chart-4',
                          )}
                          style={{ width: `${load.share}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-subtle">{load.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="mt-3 text-center text-xs text-subtle">
              Illustrative preview with sample values.
            </p>
          </div>
        </section>

        <section id="how-it-works" className="border-y border-border/70 bg-surface/60">
          <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
            <h2 className="max-w-2xl font-display text-3xl font-semibold text-balance text-forest sm:text-4xl">
              Three inputs. A bill you can argue with.
            </h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
              {STEPS.map((step) => (
                <div key={step.number} className="border-t-2 border-forest pt-5">
                  <span className="tabular font-display text-sm font-semibold text-primary">
                    {step.number}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-semibold text-forest">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-subtle">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start lg:gap-16">
            <div className="lg:sticky lg:top-24">
              <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
                What&apos;s inside
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold text-balance text-forest sm:text-4xl">
                A bill calculator that shows its work
              </h2>
              <p className="mt-4 text-base leading-relaxed text-subtle">
                Most calculators guess a single rate. Real bills are progressive slabs,
                fixed charges and percentage levies stacked on top. Enter the slabs from your
                bill once and every estimate is built the same way your utility builds it —
                line by line.
              </p>

              <div className="mt-8 overflow-hidden rounded-2xl bg-forest text-ivory">
                <div className="flex items-center justify-between px-5 pt-5">
                  <p className="text-xs font-semibold tracking-wide text-ivory/60 uppercase">
                    Sample · 425 units
                  </p>
                  <ReceiptText className="size-4 text-lime" aria-hidden="true" />
                </div>
                <ul className="mt-4 space-y-0 px-5">
                  {SAMPLE_SLABS.map((slab) => (
                    <li
                      key={slab.range}
                      className="flex items-baseline justify-between gap-4 border-b border-ivory/10 py-2.5 text-sm"
                    >
                      <span className="text-ivory/75">
                        {slab.range}
                        <span className="ml-2 text-xs text-ivory/45">@ Rs {slab.rate}</span>
                      </span>
                      <span className="tabular font-medium">{slab.amount}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex items-baseline justify-between gap-4 px-5 py-4">
                  <span className="text-sm text-ivory/70">Energy charges · avg Rs 32.35</span>
                  <span className="tabular font-display text-xl font-semibold text-lime">
                    Rs 13,350
                  </span>
                </div>
              </div>
              <p className="mt-2.5 text-xs text-subtle">
                Illustrative rates. Add your own slabs and charges from your latest bill.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {FEATURES.map((feature, index) => (
                <article
                  key={feature.title}
                  className={cn(
                    'rounded-2xl p-5 ring-1 ring-forest/10',
                    index === 0 ? 'bg-mint sm:col-span-2' : 'bg-card',
                    index === FEATURES.length - 1 ? 'sm:col-span-2' : '',
                  )}
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-forest text-lime">
                    <feature.icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold text-forest">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-subtle">{feature.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="solar" className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 lg:pb-24">
          <div className="grid overflow-hidden rounded-3xl bg-forest text-ivory lg:grid-cols-[1.1fr_1fr]">
            <div className="p-8 sm:p-10 lg:p-12">
              <p className="text-xs font-semibold tracking-[0.18em] text-lime uppercase">
                Rooftop solar, without the sales pitch
              </p>
              <h2 className="mt-3 font-display text-3xl font-semibold text-balance sm:text-4xl">
                Should you go solar? Let the payback answer.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-ivory/75 sm:text-base">
                Enter your monthly units and bill, the system size you were quoted and the
                installation price. Power at Home shows generation, self-consumed units,
                monthly savings and the year you break even — with every assumption on
                screen so you can change it.
              </p>
              <Link
                href={primaryHref}
                className={buttonVariants({
                  size: 'lg',
                  className: 'mt-7 h-11 gap-2 rounded-xl bg-lime px-5 font-semibold text-forest hover:bg-lime/85',
                })}
              >
                {user ? 'Try the solar calculator' : 'Run your own numbers'}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="border-t border-ivory/10 bg-ivory/[0.05] p-8 sm:p-10 lg:border-t-0 lg:border-l">
              <dl className="grid gap-6 sm:grid-cols-2">
                <div>
                  <dt className="text-xs tracking-wide text-ivory/60 uppercase">System size</dt>
                  <dd className="tabular mt-1 font-display text-3xl font-semibold text-lime">
                    3.6 kW
                  </dd>
                </div>
                <div>
                  <dt className="text-xs tracking-wide text-ivory/60 uppercase">Monthly generation</dt>
                  <dd className="tabular mt-1 font-display text-3xl font-semibold">432 kWh</dd>
                </div>
                <div>
                  <dt className="text-xs tracking-wide text-ivory/60 uppercase">Monthly bill offset</dt>
                  <dd className="tabular mt-1 font-display text-3xl font-semibold">Rs 9,800</dd>
                </div>
                <div>
                  <dt className="text-xs tracking-wide text-ivory/60 uppercase">Payback</dt>
                  <dd className="tabular mt-1 font-display text-3xl font-semibold text-lime">
                    6.8 yrs
                  </dd>
                </div>
              </dl>
              <p className="mt-6 text-xs text-ivory/50">
                Sample output at 120 units per kW per month and 70% self-consumption. No net
                metering assumed.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/70">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Link href="/" className="flex items-center gap-2.5">
              <BrandMark />
              <span className="font-display text-base font-semibold text-forest">
                Power at Home
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-subtle">
              Estimates are for planning and are only as accurate as the values you enter.
              Always compare with your utility bill.
            </p>
          </div>
          <nav aria-label="Footer" className="flex gap-6 text-sm font-medium text-subtle">
            <Link href="/auth/login" className="transition-colors hover:text-forest">
              Sign in
            </Link>
            <Link href="/auth/signup" className="transition-colors hover:text-forest">
              Create account
            </Link>
            <a href="#features" className="transition-colors hover:text-forest">
              Features
            </a>
          </nav>
        </div>
      </footer>
    </div>
  )
}
