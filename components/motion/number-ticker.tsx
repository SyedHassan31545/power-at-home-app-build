'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

function formatValue(value: number, decimals: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

function canAnimate(): boolean {
  if (typeof window === 'undefined') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  return typeof IntersectionObserver !== 'undefined'
}

/**
 * Counts a number up to its value the first time it becomes visible.
 * The server renders the final value so the page is correct without JS;
 * the first client render starts from zero, then eases up with requestAnimationFrame.
 */
export function NumberTicker({
  value,
  decimals = 0,
  prefix,
  suffix,
  duration = 900,
  className,
}: {
  value: number
  decimals?: number
  prefix?: ReactNode
  suffix?: ReactNode
  duration?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(() => (canAnimate() ? 0 : value))
  const shouldPlay = display !== value

  useEffect(() => {
    const node = ref.current
    if (!node || !shouldPlay) return

    let frame = 0
    let started = false

    const run = () => {
      if (started) return
      started = true
      const began = performance.now()
      const tick = (now: number) => {
        const progress = Math.min((now - began) / duration, 1)
        const eased = 1 - Math.pow(1 - progress, 3)
        setDisplay(value * eased)
        if (progress < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          run()
          observer.disconnect()
        }
      },
      { threshold: 0.2 },
    )
    observer.observe(node)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [shouldPlay, value, duration])

  return (
    <span ref={ref} className={className} suppressHydrationWarning>
      {prefix}
      {formatValue(display, decimals)}
      {suffix}
    </span>
  )
}
