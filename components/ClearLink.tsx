'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

const CLEAR_MS = 300 // keep in sync with .clearing in globals.css

// A card link that plays the board's line-clear flash, then navigates.
export default function ClearLink({ href, className, ...rest }: React.ComponentProps<typeof Link> & { href: string; className: string }) {
  const router = useRouter()
  const [clearing, setClearing] = useState(false)
  // Next keeps this page's state when you navigate away and back; bring the cleared card back when the board is hidden.
  useEffect(() => () => setClearing(false), [])

  const open = (e: React.MouseEvent) => {
    // Let new-tab clicks and reduced-motion users through untouched.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    e.preventDefault()
    setClearing(true)
    setTimeout(() => router.push(href), CLEAR_MS)
  }

  return <Link href={href} onClick={open} className={`${className} ${clearing ? 'clearing' : ''}`} {...rest} />
}
