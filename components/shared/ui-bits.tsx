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
        'inline-flex size-9 items-center justify-center rounded-xl bg-lime text-forest',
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
        <h1 className="text-2xl font-semibold text-balance sm:text-3xl">{title}</h1>
        {description ? (
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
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
      <span className="flex size-11 items-center justify-center rounded-xl bg-mint text-primary">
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

export function StatCard({
  label,
  value,
  unit,
  hint,
  icon: Icon,
  tone = 'plain',
}: {
  label: string
  value: string
  unit?: string
  hint?: string
  icon?: ComponentType<{ className?: string }>
  tone?: 'plain' | 'mint' | 'sky' | 'lime'
}) {
  const toneClass = {
    plain: 'bg-card',
    mint: 'bg-mint',
    sky: 'bg-sky',
    lime: 'bg-lime',
  }[tone]

  return (
    <div
      className={cn(
        'flex flex-col gap-2 rounded-2xl p-4 ring-1 ring-forest/10 sm:p-5',
        toneClass,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-wide text-subtle">{label}</p>
        {Icon ? (
          <span className="flex size-7 items-center justify-center rounded-lg bg-forest/8 text-forest">
            <Icon className="size-3.5" aria-hidden="true" />
          </span>
        ) : null}
      </div>
      <p className="tabular font-display text-[1.65rem] leading-none font-semibold text-forest sm:text-3xl">
        {value}
        {unit ? (
          <span className="ml-1 text-sm font-medium text-subtle">{unit}</span>
        ) : null}
      </p>
      {hint ? <p className="text-xs leading-relaxed text-subtle">{hint}</p> : null}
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
        'flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-forest/10',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-forest">{title}</h2>
          {description ? (
            <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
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
    primary: 'bg-primary',
    lime: 'bg-lime',
    forest: 'bg-forest',
    sky: 'bg-chart-4',
  }[tone]
  return (
    <div
      aria-hidden="true"
      className="h-1.5 w-full overflow-hidden rounded-full bg-secondary"
    >
      <div
        className={cn('bar-grow h-full rounded-full', color)}
        style={{ width: `${width}%`, animationDelay: delay ? `${delay}ms` : undefined }}
      />
    </div>
  )
}
