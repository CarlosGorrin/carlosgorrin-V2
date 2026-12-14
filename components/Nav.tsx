'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const items = [
  { href: '/#work', label: 'Work', active: (p: string) => p.startsWith('/work') },
  { href: '/story', label: 'Story', active: (p: string) => p === '/story' }
]

export default function Nav() {
  const path = usePathname()
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line/60 bg-bg/70 backdrop-blur-md">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="group flex items-center gap-2 font-semibold tracking-tight">
          <Image
            src="/images/tetris-dark.png"
            alt=""
            width={24}
            height={24}
            className="transition duration-200 group-hover:rotate-90"
          />
          <span>Carlos Gorrin</span>
        </Link>
        <ul className="flex gap-1 text-sm">
          {items.map(i => (
            <li key={i.href}>
              <Link
                href={i.href}
                aria-current={i.active(path) ? 'page' : undefined}
                className="rounded px-3 py-1.5 text-muted transition hover:text-fg aria-[current=page]:bg-accent aria-[current=page]:text-black"
              >
                {i.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
