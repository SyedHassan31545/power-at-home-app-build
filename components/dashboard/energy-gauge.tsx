'use client'

import { motion } from 'motion/react'
import { AnimatedNumber } from '@/components/motion/animated-number'
import { usePrefersReducedMotion } from '@/components/motion/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'

const RADIUS = 54
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

/**
 * Circular progress dial for the dashboard hero. The arc sweeps from zero the
 * first time it scrolls into view; reduced-motion users get the final arc.
 */
export function EnergyGauge({
  percent,
  caption,
  detail,
  className,
}: {
  percent: number
  caption: string
  detail?: string
  className?: string
}) {
  const reduceMotion = usePrefersReducedMotion()
  const clamped = Math.max(0, Math.min(100, Math.round(percent)))
  const targetOffset = CIRCUMFERENCE * (1 - clamped / 100)

  return (
    <div className={cn('flex flex-col items-center gap-2 text-center', className)}>
      <div className="relative size-40 sm:size-44">
        <svg viewBox="0 0 140 140" className="size-full -rotate-90" aria-hidden="true">
          <defs>
            <linearGradient id="energy-gauge-stroke" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ddf17c" />
              <stop offset="100%" stopColor="#7fe3c9" />
            </linearGradient>
          </defs>
          <circle
            cx="70"
            cy="70"
            r={RADIUS}
            fill="none"
            stroke="rgba(246, 250, 247, 0.12)"
            strokeWidth="9"
          />
          <motion.circle
            cx="70"
            cy="70"
            r={RADIUS}
            fill="none"
            stroke="url(#energy-gauge-stroke)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            initial={{ strokeDashoffset: CIRCUMFERENCE }}
            whileInView={{ strokeDashoffset: targetOffset }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: reduceMotion ? 0 : 1.2,
              delay: reduceMotion ? 0 : 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <AnimatedNumber
            value={clamped}
            suffix="%"
            duration={1200}
            className="tabular font-display text-[2.1rem] leading-none font-semibold text-lime"
          />
          <span className="mt-1.5 max-w-[6.5rem] text-[11px] leading-tight font-medium text-ivory/55">
            {caption}
          </span>
        </div>
      </div>
      {detail ? (
        <p className="tabular max-w-[14rem] text-xs leading-relaxed text-ivory/60">{detail}</p>
      ) : null}
    </div>
  )
}
