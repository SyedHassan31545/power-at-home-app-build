'use client'

import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { usePrefersReducedMotion } from '@/components/motion/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'

const EASE_OUT = [0.22, 1, 0.36, 1] as const

/**
 * Reveals its children once they scroll into view. Only opacity and transform
 * animate; reduced-motion users get the same tree with an instant transition.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 18,
}: {
  children: ReactNode
  className?: string
  /** Delay in milliseconds. */
  delay?: number
  y?: number
}) {
  const reduceMotion = usePrefersReducedMotion()

  return (
    <motion.div
      className={cn(className)}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12, margin: '0px 0px -6% 0px' }}
      transition={{
        duration: reduceMotion ? 0 : 0.65,
        delay: reduceMotion ? 0 : delay / 1000,
        ease: EASE_OUT,
      }}
    >
      {children}
    </motion.div>
  )
}
