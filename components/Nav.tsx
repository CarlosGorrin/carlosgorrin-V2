'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { Dict, Locale } from '@/lib/content'
import { PIECES, TYPES } from '@/lib/tetris.mjs'

const BOX = 43 // fits the 4-cell I piece: 10-unit cells on an 11-unit pitch, same as app/icon.svg
const PITCH = 11
// Brand T first (it matches the favicon), then the other pieces, each centred in the box.
const SHAPES = [[[0, 1], [1, 1], [0, 1]], ...TYPES.filter(t => t !== 'T').map(t => PIECES[t as keyof typeof PIECES].shape)].map(shape => {
  const ox = (BOX - (shape[0].length * PITCH - 1)) / 2
  const oy = (BOX - (shape.length * PITCH - 1)) / 2
  return shape.flatMap((row, r) => row.flatMap((v, c) => (v ? [[ox + c * PITCH, oy + r * PITCH]] : [])))
})

// The logo's four cells quietly slide into the next piece every few seconds.
function Mark() {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => setI(n => (n + 1) % SHAPES.length), 5000)
    return () => clearInterval(id)
  }, [])
  return (
    <svg viewBox={`0 0 ${BOX} ${BOX}`} width={24} height={24} aria-hidden className="fill-fg transition duration-200 group-hover:rotate-90">
      {SHAPES[i].map(([x, y], k) => (
        <rect key={k} width={10} height={10} style={{ transform: `translate(${x}px, ${y}px)` }} className="transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]" />
      ))}
    </svg>
  )
}

export default function Nav({ lang, locales, t }: { lang: Locale; locales: Locale[]; t: Dict['nav'] }) {
  const path = usePathname()
  const rest = path.slice(lang.length + 1) // path without the /<lang> prefix
  const items = [
    { href: `/${lang}#work`, label: t.work, active: rest.startsWith('/work') },
    { href: `/${lang}/story`, label: t.story, active: rest === '/story' }
  ]
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line/60 bg-bg/70 backdrop-blur-md">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href={`/${lang}`} className="group flex items-center gap-2 font-semibold tracking-tight">
          <Mark />
          {/* Middle names drop below sm so the nav fits on phones. */}
          <span className="nav-name">
            Carlos <span className="hidden sm:inline">Gonzalo </span>Gorrin<span className="hidden sm:inline"> Suarez</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <ul className="flex gap-1 text-sm">
            {items.map(i => (
              <li key={i.href}>
                <Link
                  href={i.href}
                  aria-current={i.active ? 'page' : undefined}
                  className="rounded px-3 py-1.5 text-muted transition hover:text-fg aria-[current=page]:bg-accent aria-[current=page]:text-black"
                >
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul aria-label={t.language} className="flex rounded border border-line font-mono text-xs">
            {locales.map(l => (
              <li key={l}>
                <Link
                  href={`/${l}${rest}`}
                  hrefLang={l}
                  lang={l}
                  aria-current={l === lang ? 'true' : undefined}
                  onClick={() => (document.cookie = `lang=${l}; path=/; max-age=31536000; samesite=lax`)}
                  className="block px-2 py-1 uppercase text-muted transition hover:text-fg aria-[current=true]:text-accent"
                >
                  {l}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  )
}
