'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { Dict, Locale } from '@/lib/i18n'
import { PIECES, TYPES } from '@/lib/tetris.mjs'

const BOX = 43 // fits the 4-cell I piece: 10-unit cells on an 11-unit pitch, same as app/icon.svg
const PITCH = 11
// Brand T first (it matches the favicon), then the other pieces, each centred in the box.
const SHAPES = [
  [
    [0, 1],
    [1, 1],
    [0, 1]
  ],
  ...TYPES.filter(t => t !== 'T').map(t => PIECES[t as keyof typeof PIECES].shape)
].map(shape => {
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
        <rect
          key={k}
          width={10}
          height={10}
          style={{ transform: `translate(${x}px, ${y}px)` }}
          className="transition-transform duration-700 ease-[cubic-bezier(0.65,0,0.35,1)]"
        />
      ))}
    </svg>
  )
}

export default function Nav({ lang, locales, t }: { lang: Locale; locales: readonly Locale[]; t: Dict['nav'] }) {
  const path = usePathname()
  const rest = path.slice(lang.length + 1) // path without the /<lang> prefix
  const home = rest === ''
  // Scroll-spy: on the home, Work counts as current while its section crosses the middle of the screen.
  const inWork = useInView(home && 'work', '-50% 0px -50% 0px', false)
  // 'page' for a case study, 'location' for the section in view on the home.
  const items = [
    {
      href: `/${lang}#work`,
      label: t.work,
      current: rest.startsWith('/work') || rest.startsWith('/lab') ? 'page' : home && inWork ? 'location' : undefined
    },
    { href: `/${lang}/about`, label: t.about, current: rest === '/about' ? 'page' : undefined }
  ] as const
  const [atTop, setAtTop] = useState(true)
  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 80)
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])
  // On the home the hero wordmark is the name; the nav shows it only once that has scrolled under the bar.
  const heroVisible = useInView(home && 'hero-name', '-56px 0px 0px 0px', true)
  const showName = !home || !heroVisible
  // Off the home the mark goes home; on the home it goes back to the top, and says nothing when already there.
  const tip = !home ? t.home : atTop ? null : t.top
  const toTop = (e: React.MouseEvent) => {
    if (!home || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    scrollTo({ top: 0 }) // html's scroll-behavior makes this smooth, and instant under reduced motion
  }
  // Next ignores a link to the URL you're already on, so after scrolling away from #work the link did nothing.
  const toHash = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const hash = new URL(e.currentTarget.href).hash
    if (!home || !hash || hash !== location.hash || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    document.getElementById(hash.slice(1))?.scrollIntoView()
  }
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line/60 bg-bg/70 backdrop-blur-md">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href={`/${lang}`} onClick={toTop} className="group relative flex items-center gap-2 font-semibold tracking-tight">
          <Mark />
          {/* Faded, not removed, so screen readers always get the link's name; at 410px and below only the mark fits next to the links. */}
          <span
            className={`transition-opacity duration-300 motion-reduce:transition-none max-[420px]:sr-only ${showName ? '' : 'opacity-0'}`}
          >
            Carlos Gorrin
          </span>
          {tip && (
            <span
              aria-hidden
              className="pointer-events-none absolute top-full left-0 mt-2 rounded border border-line bg-panel px-2 py-1 font-mono text-xs font-normal whitespace-nowrap text-fg opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              {tip}
            </span>
          )}
        </Link>
        <div className="flex items-center gap-3">
          <ul className="flex gap-1 text-sm">
            {items.map(i => (
              <li key={i.href}>
                <Link
                  href={i.href}
                  onClick={toHash}
                  aria-current={i.current}
                  data-current={i.current ? '' : undefined}
                  className="rounded px-2 py-1.5 whitespace-nowrap text-muted transition hover:text-fg data-current:bg-accent data-current:text-black min-[420px]:px-3"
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
                  className="block px-2 py-1 text-muted uppercase transition hover:text-fg aria-[current=true]:text-accent"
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

// Whether the element with this id crosses the viewport shrunk by rootMargin; `initial` until it has been measured.
function useInView(id: string | false, rootMargin: string, initial: boolean) {
  const [inView, setInView] = useState(initial)
  useEffect(() => {
    const el = id && document.getElementById(id)
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin })
    io.observe(el)
    return () => io.disconnect()
  }, [id, rootMargin])
  return inView
}
