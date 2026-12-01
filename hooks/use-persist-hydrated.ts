"use client"

import { useEffect, useState } from "react"

interface PersistApi {
  persist: {
    hasHydrated: () => boolean
    onFinishHydration: (fn: () => void) => () => void
  }
}

/**
 * True once a zustand `persist` store has been restored from localStorage.
 * Before that its state holds only defaults (empty list, signed out, …), so UI
 * that depends on it should wait instead of flashing an empty or wrong state.
 */
export function usePersistHydrated(store: PersistApi) {
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const unsubscribe = store.persist.onFinishHydration(() => setHydrated(true))
    setHydrated(store.persist.hasHydrated())
    return unsubscribe
  }, [store])

  return hydrated
}
