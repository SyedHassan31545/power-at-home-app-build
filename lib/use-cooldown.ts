'use client'

import { useCallback, useEffect, useState } from 'react'

/**
 * Counts down a short lock-out after an auth request so people cannot
 * accidentally fire the same email request again while waiting for it.
 */
export function useCooldown() {
  const [until, setUntil] = useState(0)
  const [now, setNow] = useState(0)

  useEffect(() => {
    if (!until) return
    const timer = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= until) window.clearInterval(timer)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [until])

  const start = useCallback((seconds: number) => {
    setNow(Date.now())
    setUntil(Date.now() + seconds * 1000)
  }, [])

  const remaining = until ? Math.max(0, Math.ceil((until - now) / 1000)) : 0

  return { remaining, active: remaining > 0, start }
}

export function formatCooldown(seconds: number): string {
  if (seconds >= 60) {
    const minutes = Math.floor(seconds / 60)
    const rest = seconds % 60
    return `${minutes}:${String(rest).padStart(2, '0')}`
  }
  return `${seconds}s`
}
