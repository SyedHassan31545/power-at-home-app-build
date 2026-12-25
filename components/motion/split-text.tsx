'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * Word-by-word masked headline reveal. Words rise from behind their own
 * overflow mask; the transition lives in CSS so reduced-motion users read it
 * immediately. `trigger="mount"` plays on load, `"inView"` waits to scroll in.
 */
export function SplitText({
  text,
  className,
  delay = 0,
  stagger = 55,
  trigger = 'inView',
}: {
  text: string
  className?: string
  /** Base delay in milliseconds. */
  delay?: number
  /** Per-word stagger in milliseconds. */
  stagger?: number
  trigger?: 'mount' | 'inView'
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    if (trigger === 'mount') {
      const frame = requestAnimationFrame(() => setActive(true))
      return () => cancelAnimationFrame(frame)
    }

    const node = ref.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      const frame = requestAnimationFrame(() => setActive(true))
      return () => cancelAnimationFrame(frame)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setActive(true)
          observer.disconnect()
        }
      },
      { threshold: 0.2, rootMargin: '0px 0px -5% 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [trigger])

  const words = text.split(' ')

  return (
    <span
      ref={ref}
      className={cn('inline', className)}
      data-split-active={active ? 'true' : 'false'}
    >
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span className="inline-block overflow-hidden pb-[0.14em] -mb-[0.14em] align-bottom">
            <span
              className="split-word inline-block"
              style={{ transitionDelay: `${delay + index * stagger}ms` }}
            >
              {word}
            </span>
          </span>
          {index < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </span>
  )
}
