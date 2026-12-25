'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { animate, useInView } from 'motion/react'
import { usePrefersReducedMotion } from '@/components/motion/use-prefers-reduced-motion'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

function formatValue(value: number, decimals: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

/**
 * Counts up to its value the first time it scrolls into view, then glides
 * between later value changes (used by the interactive sample on the landing page).
 * The server renders the final value, so the page stays correct without JS.
 */
export function AnimatedNumber({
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
  const wrapperRef = useRef<HTMLSpanElement>(null)
  const numberRef = useRef<HTMLSpanElement>(null)
  const current = useRef(value)
  const previousValue = useRef(value)
  const hasEntered = useRef(false)
  const controlsRef = useRef<{ stop: () => void } | null>(null)

  const reduceMotion = usePrefersReducedMotion()
  const inView = useInView(wrapperRef, { once: true, amount: 0.2 })

  const write = (next: number, places: number) => {
    if (numberRef.current) {
      numberRef.current.textContent = formatValue(next, places)
    }
  }

  // Entrance: count up from zero the first time the number is visible.
  useEffect(() => {
    if (!inView) return

    if (hasEntered.current) {
      if (reduceMotion) {
        controlsRef.current?.stop()
        current.current = value
        write(value, decimals)
      }
      return
    }
    hasEntered.current = true

    if (reduceMotion) {
      current.current = value
      write(value, decimals)
      return
    }

    const controls = animate(0, value, {
      duration: Math.max(duration, 1) / 1000,
      ease: EASE_OUT,
      onUpdate: (next) => {
        current.current = next
        write(next, decimals)
      },
      onComplete: () => {
        current.current = value
        write(value, decimals)
      },
    })
    controlsRef.current = controls
    return () => controls.stop()
  }, [inView, reduceMotion, duration, value, decimals])

  // Value changes after entrance: glide from wherever the number currently is.
  useEffect(() => {
    if (previousValue.current === value) return
    previousValue.current = value
    if (!hasEntered.current) return

    if (reduceMotion) {
      current.current = value
      write(value, decimals)
      return
    }

    controlsRef.current?.stop()
    const from = current.current
    const controls = animate(from, value, {
      duration: 0.65,
      ease: EASE_OUT,
      onUpdate: (next) => {
        current.current = next
        write(next, decimals)
      },
      onComplete: () => {
        current.current = value
        write(value, decimals)
      },
    })
    controlsRef.current = controls
    return () => controls.stop()
  }, [value, decimals, reduceMotion])

  return (
    <span ref={wrapperRef} className={className} suppressHydrationWarning>
      {prefix}
      <span ref={numberRef}>{formatValue(value, decimals)}</span>
      {suffix}
    </span>
  )
}
