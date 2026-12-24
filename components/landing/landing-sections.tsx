import Link from 'next/link'
import {
  ArrowRight,
  Calculator,
  Check,
  Clock,
  History,
  Lightbulb,
  Plug,
  ReceiptText,
  ShieldCheck,
  Sun,
  Users,
} from 'lucide-react'
import { Reveal } from '@/components/motion/reveal'
import { BrandMark } from '@/components/shared/ui-bits'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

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

const ASSUMPTIONS = [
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
    icon: ShieldCheck,
    title: 'No invented numbers',
    body: 'Nothing is pre-filled with official tariffs, taxes, FPA/QTA adjustments or live outage schedules. You enter what is on your bill; the app does the arithmetic.',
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

const SAMPLE_SLABS = [
  { range: '0 – 100 units', rate: '22.00', amount: '2,200' },
  { range: '100 – 200 units', rate: '28.00', amount: '2,800' },
  { range: '200 – 300 units', rate: '31.00', amount: '3,100' },
  { range: 'Above 300 · 125 units', rate: '42.00', amount: '5,250' },
]

const EXPERTS = [
  'Priced from your own tariff — no guessed rates',
  'Works with your current bill and meter',
  'Estimates you can check by hand',
]

export function HeroCopy({
  primaryHref,
  primaryLabel,
}: {
  primaryHref: string
  primaryLabel: string
}) {
  return (
    <div className="rise-in">
      <p className="inline-flex items-center gap-2 rounded-full bg-mint px-3 py-1.5 text-xs font-semibold text-forest ring-1 ring-primary/15">
        <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
        Built for slab tariffs, load shedding and rooftop solar
      </p>
      <h1 className="mt-5 font-display text-4xl leading-[0.98] font-semibold tracking-[-0.03em] text-balance text-forest sm:text-5xl lg:text-[3.9rem]">
        Know every unit.
        <br />
        Own every rupee.
      </h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-pretty text-subtle sm:text-lg">
        Power at Home turns your appliances and your own tariff slabs into a bill you can see
        coming. Track what runs, calculate what it costs, plan around outages and judge solar
        with real numbers.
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
  )
}

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-y border-border/70 bg-surface/60">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            How it works
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold text-balance text-forest sm:text-4xl">
            Three inputs. A bill you can argue with.
          </h2>
        </Reveal>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
          {STEPS.map((step, index) => (
            <Reveal key={step.number} delay={index * 80}>
              <li className="border-t-2 border-forest pt-5">
                <span className="tabular font-display text-sm font-semibold text-primary">
                  {step.number}
                </span>
                <h3 className="mt-2 font-display text-lg font-semibold text-forest">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-subtle">{step.body}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function FeaturesSection() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:px-8 lg:py-24">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start lg:gap-16">
        <Reveal className="lg:sticky lg:top-24">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            What&apos;s inside
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-balance text-forest sm:text-4xl">
            A bill calculator that shows its work
          </h2>
          <p className="mt-4 text-base leading-relaxed text-subtle">
            Most calculators guess a single rate. Real bills are progressive slabs, fixed
            charges and percentage levies stacked on top. Enter the slabs from your bill once
            and every estimate is built the same way your utility builds it — line by line.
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
              <span className="text-sm text-ivory/70">Energy charges · avg Rs 31.41</span>
              <span className="tabular font-display text-xl font-semibold text-lime">
                Rs 13,350
              </span>
            </div>
          </div>
          <p className="mt-2.5 text-xs text-subtle">
            Illustrative rates. Add your own slabs and charges from your latest bill.
          </p>
        </Reveal>

        <ul className="grid gap-4 sm:grid-cols-2">
          {FEATURES.map((feature, index) => (
            <Reveal
              key={feature.title}
              delay={(index % 2) * 70}
              className={cn(index === 0 ? 'sm:col-span-2' : '', index === FEATURES.length - 1 ? 'sm:col-span-2' : '')}
            >
              <li
                className={cn(
                  'flex h-full flex-col rounded-2xl p-5 ring-1 ring-forest/10',
                  index === 0 ? 'bg-mint' : 'bg-card',
                )}
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-forest text-lime">
                  <feature.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-base font-semibold text-forest">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-subtle">{feature.body}</p>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function AssumptionsSection() {
  return (
    <section id="assumptions" className="scroll-mt-20 border-y border-border/70 bg-surface/60">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-20">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              Straight answers
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-balance text-forest sm:text-4xl">
              What every estimate assumes
            </h2>
            <p className="mt-4 text-base leading-relaxed text-subtle">
              So you can check the arithmetic yourself — and know exactly what the app does not
              make up.
            </p>
          </div>
        </Reveal>
        <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {ASSUMPTIONS.map((item, index) => (
            <Reveal key={item.title} delay={(index % 3) * 70}>
              <li className="flex gap-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary ring-1 ring-forest/10">
                  <item.icon className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-forest">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-subtle">{item.body}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function SolarCalloutSection({
  primaryHref,
  signedIn,
}: {
  primaryHref: string
  signedIn: boolean
}) {
  return (
    <section id="solar" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:px-8 lg:py-24">
      <Reveal>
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
              installation price. Power at Home shows generation, self-consumed units, monthly
              savings and the year you break even — with every assumption on screen so you can
              change it.
            </p>
            <Link
              href={primaryHref}
              className={buttonVariants({
                size: 'lg',
                className: 'mt-7 h-11 gap-2 rounded-xl bg-lime px-5 font-semibold text-forest hover:bg-lime/85',
              })}
            >
              {signedIn ? 'Try the solar calculator' : 'Run your own numbers'}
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
      </Reveal>
    </section>
  )
}

export function CtaBandSection({
  primaryHref,
  primaryLabel,
  signedIn,
}: {
  primaryHref: string
  primaryLabel: string
  signedIn: boolean
}) {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-16 sm:px-8 lg:pb-24">
      <Reveal>
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-mint p-8 ring-1 ring-primary/15 sm:p-10 md:flex-row md:items-center">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-semibold text-balance text-forest sm:text-3xl">
              Start with one appliance. Add the AC later.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-subtle sm:text-base">
              A fridge and a fan are enough to see your first monthly estimate. Nothing is
              shared with anyone unless you invite them to your household.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={primaryHref}
              className={buttonVariants({
                size: 'lg',
                className: 'h-11 gap-2 rounded-xl px-5 font-semibold',
              })}
            >
              {primaryLabel}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            {signedIn ? null : (
              <Link
                href="/auth/login"
                className={buttonVariants({
                  variant: 'outline',
                  size: 'lg',
                  className: 'h-11 rounded-xl border-primary/20 bg-card px-5 font-semibold',
                })}
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  )
}

export function LandingFooter() {
  return (
    <footer className="border-t border-border/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Link
            href="/"
            className="flex w-fit items-center gap-2.5 rounded-xl focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
          >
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
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm font-medium text-subtle">
          <a href="#how-it-works" className="transition-colors hover:text-forest">
            How it works
          </a>
          <a href="#features" className="transition-colors hover:text-forest">
            Features
          </a>
          <a href="#assumptions" className="transition-colors hover:text-forest">
            Assumptions
          </a>
          <a href="#solar" className="transition-colors hover:text-forest">
            Solar
          </a>
          <Link href="/auth/login" className="transition-colors hover:text-forest">
            Sign in
          </Link>
          <Link href="/auth/signup" className="transition-colors hover:text-forest">
            Create account
          </Link>
        </nav>
      </div>
      <div className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-5 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>Power at Home · Household energy planning for Pakistan</p>
          <p>Made for estimates you can check by hand.</p>
        </div>
      </div>
    </footer>
  )
}
