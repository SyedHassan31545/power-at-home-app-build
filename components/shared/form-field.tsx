import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function FormField({
  label,
  htmlFor,
  error,
  hint,
  className,
  children,
  action,
}: {
  label: ReactNode
  htmlFor?: string
  error?: string | null
  hint?: ReactNode
  className?: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={htmlFor}
          className="text-xs font-semibold tracking-wide text-muted-foreground"
        >
          {label}
        </label>
        {action}
      </div>
      {children}
      {hint ? <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p> : null}
      {error ? (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export const inputBaseClass = 'h-10 rounded-xl bg-card px-3 text-sm'

export function FormError({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div
      role="alert"
      className="rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-sm text-destructive"
    >
      {message}
    </div>
  )
}
