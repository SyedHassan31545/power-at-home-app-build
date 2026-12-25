'use client'

import { useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * A card with a soft radial spotlight that follows the pointer. The position is
 * written to CSS custom properties so hovering never re-renders the React tree.
 */
export function SpotlightCard({
  children,
  className,
  spotlightColor = 'rgba(221, 241, 124, 0.16)',
  radius = 380,
}: {
  children: ReactNode
  className?: string
  spotlightColor?: string
  radius?: number
}) {
  const ref = useRef<HTMLDivElement>(null)

  const handleMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const node = ref.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    node.style.setProperty('--spot-x', `${event.clientX - rect.left}px`)
    node.style.setProperty('--spot-y', `${event.clientY - rect.top}px`)
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      className={cn('group/spot relative overflow-hidden', className)}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{
          background: `radial-gradient(${radius}px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${spotlightColor}, transparent 62%)`,
        }}
      />
      <div className="relative flex h-full flex-col">{children}</div>
    </div>
  )
}
