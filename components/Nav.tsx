'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Dict, Locale } from '@/lib/content'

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
          <Image
            src="/images/tetris-dark.png"
            alt=""
            width={24}
            height={24}
            className="transition duration-200 group-hover:rotate-90"
          />
          <span>Carlos Gorrin</span>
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
