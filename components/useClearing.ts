'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

const CLEAR_MS = 300 // keep in sync with .clearing in globals.css

// Board cards play a line-clear flash, then navigate.
export function useClearing() {
  const router = useRouter()
  const [clearing, setClearing] = useState<string | null>(null)
  // Next keeps this page's state when you navigate away and back; bring the cleared card back when the board is hidden.
  useEffect(() => () => setClearing(null), [])

  const open = (e: React.MouseEvent, href: string, key: string) => {
    // Let new-tab clicks and reduced-motion users through untouched.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    e.preventDefault()
    setClearing(key)
    setTimeout(() => router.push(href), CLEAR_MS)
  }

  return { clearing, open }
}
