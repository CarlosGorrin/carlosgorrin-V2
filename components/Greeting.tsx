'use client'

import { useEffect, useRef, useState } from 'react'

// Swaps to a different line whenever the reader isn't looking: each time the page is shown
// (Next keeps it alive across menu navigation) and each time the greeting scrolls out of view.
export default function Greeting({ lines }: { lines: string[] }) {
  const [i, setI] = useState(-1) // -1 until the browser picks; the page is prerendered, so the server can't
  const ref = useRef<HTMLParagraphElement>(null)
  const current = useRef(-1)
  const seen = useRef(-1) // last line actually on screen; never pick it again right away

  useEffect(() => {
    const next = () => {
      let n = current.current
      while (lines.length > 2 && (n === current.current || n === seen.current)) n = Math.floor(Math.random() * lines.length)
      if (lines.length <= 2) n = (n + 1) % lines.length
      current.current = n
      setI(n)
    }
    next()
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? (seen.current = current.current) : next()))
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [lines.length])

  return (
    <p ref={ref} className="font-mono text-sm text-accent transition-opacity duration-500" style={{ opacity: i < 0 ? 0 : 1 }}>
      {lines[Math.max(i, 0)]}
    </p>
  )
}
