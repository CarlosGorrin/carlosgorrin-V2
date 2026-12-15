'use client'

import { useEffect, useState } from 'react'

// shortcut: fakes network latency over the static demo data so loading states are real UI; swap for a fetch of the latest snapshot once the model APIs are wired.
export function useRadarData() {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!loading) return
    const t = setTimeout(() => setLoading(false), 900)
    return () => clearTimeout(t)
  }, [loading])
  return { loading, refresh: () => setLoading(true) }
}
