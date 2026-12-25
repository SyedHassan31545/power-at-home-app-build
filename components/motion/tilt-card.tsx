'use client'

import { useRef, type ReactNode } from 'react'
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'motion/react'
import { usePrefersReducedMotion } from '@/components/motion/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'

/**
 * Subtle spring-damped 3D tilt with a light glare that tracks the pointer.
 * Disabled for reduced motion and for touch/pen pointers.
 */
export function TiltCard({
  children,
  className,
  maxTilt = 6,
}: {
  children: ReactNode
  className?: string
  maxTilt?: number
}) {
  const ref = useRef<HTMLDivElement>(null)
  const glareRef = useRef<HTMLDivElement>(null)
  const reduceMotion = usePrefersReducedMotion()
  const rotateX = useSpring(0, { stiffness: 180, damping: 20, mass: 0.6 })
  const rotateY = useSpring(0, { stiffness: 180, damping: 20, mass: 0.6 })
  const glareX = useMotionValue(50)
  const glareY = useMotionValue(30)
  const glare = useMotionTemplate`radial-gradient(420px circle at ${glareX}% ${glareY}%, rgba(255, 255, 255, 0.16), transparent 60%)`

  const handleMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion) return
    const node = ref.current
    if (!node) return
    const rect = node.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width
    const py = (event.clientY - rect.top) / rect.height
    rotateY.set((px - 0.5) * maxTilt * 2)
    rotateX.set(-(py - 0.5) * maxTilt * 2)
    glareX.set(px * 100)
    glareY.set(py * 100)
    if (glareRef.current) glareRef.current.style.opacity = '1'
  }

  const reset = () => {
    rotateX.set(0)
    rotateY.set(0)
    if (glareRef.current) glareRef.current.style.opacity = '0'
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      style={{ rotateX, rotateY, transformPerspective: 1200, transformStyle: 'preserve-3d' }}
      className={cn('relative', className)}
    >
      {children}
      <motion.div
        ref={glareRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300"
        style={{ background: glare }}
      />
    </motion.div>
  )
}
