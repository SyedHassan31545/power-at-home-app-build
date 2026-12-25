'use client'

import { useId } from 'react'
import { cn } from '@/lib/utils'

const PATHS = [
  'M -80 620 C 140 560, 220 330, 420 350 S 700 560, 880 360 S 1120 120, 1320 170',
  'M -60 500 C 180 470, 300 200, 520 220 S 800 420, 980 250 S 1200 60, 1340 90',
  'M -40 730 C 220 690, 360 540, 560 520 S 860 620, 1020 430 S 1220 280, 1340 300',
  'M -100 360 C 120 320, 260 120, 460 110 S 760 260, 940 140 S 1180 -20, 1340 30',
  'M 40 820 C 260 760, 420 700, 600 640 S 860 720, 1040 560 S 1240 420, 1380 400',
]

/**
 * Lightweight SVG "current" field — static traces with a dashed pulse running
 * along each one. Colour variants match the ivory and forest sections.
 */
export function CurrentBeams({
  variant = 'light',
  className,
  paths = PATHS,
}: {
  variant?: 'light' | 'dark'
  className?: string
  paths?: string[]
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const gradientId = `beams-${id}`
  const dark = variant === 'dark'
  const baseStroke = dark ? 'rgba(221, 241, 124, 0.16)' : 'var(--teal)'
  const baseOpacity = dark ? 1 : 0.2
  const pulseStroke = dark ? '#ddf17c' : 'var(--teal)'

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor={pulseStroke} stopOpacity="0" />
          <stop offset="35%" stopColor={pulseStroke} stopOpacity={dark ? 0.9 : 0.65} />
          <stop offset="70%" stopColor={dark ? '#7fe3c9' : 'var(--primary)'} stopOpacity={dark ? 0.85 : 0.5} />
          <stop offset="100%" stopColor={pulseStroke} stopOpacity="0" />
        </linearGradient>
      </defs>

      {paths.map((d, index) => (
        <g key={d}>
          <path d={d} fill="none" stroke={baseStroke} strokeOpacity={baseOpacity} strokeWidth={1} />
          <path
            d={d}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth={dark ? 1.6 : 1.3}
            strokeLinecap="round"
            strokeDasharray="110 1290"
            className="beam-flow"
            style={{
              ['--beam-duration' as string]: `${7 + index * 1.7}s`,
              ['--beam-delay' as string]: `${index * -2.1}s`,
            }}
          />
        </g>
      ))}

      {dark
        ? [
            [420, 350],
            [880, 360],
            [520, 220],
          ].map(([cx, cy], index) => (
            <g key={`${cx}-${cy}`}>
              <circle cx={cx} cy={cy} r={3.5} fill="var(--lime)" opacity={0.9} />
              <circle
                cx={cx}
                cy={cy}
                r={8}
                fill="none"
                stroke="var(--lime)"
                strokeOpacity={0.35}
                className="pulse-ring"
                style={{
                  transformOrigin: `${cx}px ${cy}px`,
                  animationDelay: `${index * 0.7}s`,
                }}
              />
            </g>
          ))
        : null}
    </svg>
  )
}
