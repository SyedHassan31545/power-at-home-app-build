'use client'

import { useTheme } from 'next-themes'
import { Check, Monitor, Moon, Sun } from 'lucide-react'
import { useMounted } from '@/lib/use-mounted'
import { cn } from '@/lib/utils'

type ToggleTone = 'surface' | 'onDark'

/**
 * Compact one-click light/dark switch. The sun and moon swap with a CSS
 * transition keyed off the `.dark` class, so the correct icon is painted on
 * the very first frame even before React hydrates.
 */
export function ThemeToggle({
  tone = 'surface',
  className,
}: {
  tone?: ToggleTone
  className?: string
}) {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useMounted()

  const isDark = resolvedTheme === 'dark'
  const label = mounted
    ? isDark
      ? 'Switch to light mode'
      : 'Switch to dark mode'
    : 'Toggle color theme'

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={label}
      title={label}
      className={cn(
        'group relative inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border transition-all duration-300 ease-out active:scale-95 focus-visible:ring-3 focus-visible:outline-none',
        tone === 'onDark'
          ? 'border-ivory/15 bg-ivory/[0.06] text-ivory hover:border-lime/40 hover:bg-ivory/12 focus-visible:ring-lime/60'
          : 'border-border/70 bg-card/70 text-foreground hover:border-primary/40 hover:bg-mint focus-visible:ring-ring/50',
        className,
      )}
    >
      <Sun
        aria-hidden="true"
        className="size-4.5 rotate-0 scale-100 opacity-100 transition-all duration-500 ease-out dark:-rotate-90 dark:scale-0 dark:opacity-0"
      />
      <Moon
        aria-hidden="true"
        className="absolute size-4.5 rotate-90 scale-0 opacity-0 transition-all duration-500 ease-out dark:rotate-0 dark:scale-100 dark:opacity-100"
      />
    </button>
  )
}

const OPTIONS = [
  { value: 'light', label: 'Light', description: 'Ivory and forest', icon: Sun },
  { value: 'dark', label: 'Dark', description: 'Low-glare forest night', icon: Moon },
  { value: 'system', label: 'System', description: 'Follows your device', icon: Monitor },
] as const

/**
 * Three-way appearance control for the settings screen, including the
 * System Default option.
 */
export function ThemeSelector({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const mounted = useMounted()

  return (
    <div
      role="radiogroup"
      aria-label="Color theme"
      className={cn('grid gap-2.5 sm:grid-cols-3', className)}
    >
      {OPTIONS.map((option) => {
        const Icon = option.icon
        const selected = mounted && theme === option.value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => setTheme(option.value)}
            className={cn(
              'relative flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all duration-300 ease-out focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none sm:flex-col sm:items-start sm:gap-2.5',
              selected
                ? 'border-primary/45 bg-mint text-foreground shadow-[0_16px_32px_-26px_rgba(13,42,37,0.75)]'
                : 'border-border/80 bg-background/60 text-muted-foreground hover:border-primary/30 hover:bg-surface/70 hover:text-foreground',
            )}
          >
            <span
              className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors duration-300',
                selected
                  ? 'bg-card text-primary ring-1 ring-primary/20'
                  : 'bg-surface text-muted-foreground',
              )}
            >
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{option.label}</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                {option.description}
              </span>
            </span>
            {selected ? (
              <span className="absolute top-3 right-3 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Check className="size-3" aria-hidden="true" />
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
