'use client'

import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/**
 * True after hydration and false during the server render. Lets theme-aware
 * labels read the stored theme without a hydration mismatch or an effect.
 */
export function useMounted(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
}
