import type { ComponentType, ReactNode } from 'react'
import {
  CookingPot,
  Fan,
  Laptop,
  Lightbulb,
  Plug,
  Refrigerator,
  ShowerHead,
  Snowflake,
  Tv,
  WashingMachine,
  Zap,
} from 'lucide-react'
import { NumberTicker } from '@/components/motion/number-ticker'
import { cn } from '@/lib/utils'

const CATEGORY_ICONS: Record<string, ComponentType<{ className?: string }>> = {
  laptop: Laptop,
  snowflake: Snowflake,
  tv: Tv,
  'cooking-pot': CookingPot,
  'washing-machine': WashingMachine,
  lightbulb: Lightbulb,
  plug: Plug,
  refrigerator: Refrigerator,
  'shower-head': ShowerHead,
  fan: Fan,
}

export function CategoryIcon({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  const Icon = CATEGORY_ICONS[name] ?? Plug
  return <Icon className={className} aria-hidden="true" />
}

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-[0.75rem] bg-gradient-to-br from-brand-lime to-brand-mint text-forest shadow-[inset_0_1px_0_rgba(255,255,255,0.65),0_10px_20px_-12px_rgba(13,42,37,0.65)]',
        className,
      )}
    >
      <Zap className="size-5" aria-hidden="true" />
    </span>
  )
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <span
          aria-hidden="true"
          className="mb-3.5 block h-1 w-10 rounded-full bg-gradient-to-r from-primary to-lime"
        />
        <h1 className="text-[1.7rem] leading-tight font-semibold tracking-[-0.03em] text-balance text-foreground sm:text-[2.1rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: ComponentType<{ className?: string }>
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-10 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-mint to-sky text-primary ring-1 ring-primary/10">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="max-w-sm">
        <p className="font-display font-semibold text-foreground">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  )
}

const STAT_TONES = {
  plain: {
    surface: 'bg-card',
    ink: 'text-foreground',
    muted: 'text-subtle',
    icon: 'bg-foreground/8 text-foreground',
  },
  mint: {
    surface: 'bg-mint',
    ink: 'text-foreground',
    muted: 'text-subtle',
    icon: 'bg-foreground/8 text-foreground',
  },
  sky: {
    surface: 'bg-sky',
    ink: 'text-foreground',
    muted: 'text-subtle',
    icon: 'bg-foreground/8 text-foreground',
  },
  // Lime stays a bright accent in both themes, so it keeps dark forest ink.
  lime: {
    surface: 'bg-lime',
    ink: 'text-forest',
    muted: 'text-forest/75',
    icon: 'bg-forest/10 text-forest',
  },
} as const

export function StatCard({
  label,
  value,
  unit,
  hint,
  icon: Icon,
  tone = 'plain',
  ticker,
  className,
}: {
  label: string
  value: string
  unit?: string
  hint?: string
  icon?: ComponentType<{ className?: string }>
  tone?: 'plain' | 'mint' | 'sky' | 'lime'
  /** When provided, the numeric value counts up and animates on change. */
  ticker?: {
    value: number
    decimals?: number
    prefix?: string
    suffix?: string
    duration?: number
  }
  className?: string
}) {
  const toneStyles = STAT_TONES[tone]

  return (
    <div
      className={cn(
        'group relative flex flex-col gap-2.5 overflow-hidden rounded-2xl p-4 ring-1 ring-foreground/10 shadow-[inset_0_1px_0_var(--card-highlight)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_44px_-30px_rgba(13,42,37,0.55)] sm:p-5',
        toneStyles.surface,
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p
          className={cn(
            'text-[11px] font-semibold tracking-[0.12em] uppercase',
            toneStyles.muted,
          )}
        >
          {label}
        </p>
        {Icon ? (
          <span
            className={cn(
              'flex size-8 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-105',
              toneStyles.icon,
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
          </span>
        ) : null}
      </div>
      <p
        className={cn(
          'tabular font-display text-[1.7rem] leading-none font-semibold sm:text-[1.9rem]',
          toneStyles.ink,
        )}
      >
        {ticker ? (
          <NumberTicker
            value={ticker.value}
            decimals={ticker.decimals}
            prefix={ticker.prefix}
            suffix={ticker.suffix}
            duration={ticker.duration ?? 1000}
          />
        ) : (
          value
        )}
        {unit ? (
          <span className={cn('ml-1 text-sm font-medium', toneStyles.muted)}>{unit}</span>
        ) : null}
      </p>
      {hint ? (
        <p className={cn('text-xs leading-relaxed', toneStyles.muted)}>{hint}</p>
      ) : null}
    </div>
  )
}

export function SectionCard({
  title,
  description,
  action,
  children,
  className,
}: {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={cn(
        'relative flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 shadow-[0_22px_50px_-42px_rgba(13,42,37,0.55)] transition-shadow duration-300 hover:shadow-[0_26px_54px_-38px_rgba(13,42,37,0.5)] sm:p-6',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold tracking-[-0.01em] text-foreground">
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  )
}

export function ShareBar({
  share,
  tone = 'primary',
  delay = 0,
}: {
  share: number
  tone?: 'primary' | 'lime' | 'forest' | 'sky'
  delay?: number
}) {
  const width = Math.max(2, Math.min(100, share))
  const color = {
    primary: 'bg-gradient-to-r from-primary to-teal',
    lime: 'bg-lime',
    forest: 'bg-chart-2',
    sky: 'bg-chart-4',
  }[tone]
  return (
    <div
      aria-hidden="true"
      className="h-2 w-full overflow-hidden rounded-full bg-foreground/[0.07]"
    >
      <div
        className={cn('bar-grow h-full rounded-full', color)}
        style={{ width: `${width}%`, animationDelay: delay ? `${delay}ms` : undefined }}
      />
    </div>
  )
}
