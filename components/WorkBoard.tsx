'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { Project } from '@/lib/content'
import { PIECES } from '@/lib/tetris.mjs'
import PieceIcon from './PieceIcon'

type Props = {
  lang: string
  level: string
  groups: { id: string; level: string; title: string }[]
  projects: Pick<Project, 'slug' | 'title' | 'group' | 'piece' | 'year' | 'summary'>[]
}

export default function WorkBoard({ lang, level, groups, projects }: Props) {
  const router = useRouter()
  const [clearing, setClearing] = useState<string | null>(null)
  // Next keeps this page's state when you navigate away and back; bring the cleared card back when the board is hidden.
  useEffect(() => () => setClearing(null), [])

  const open = (e: React.MouseEvent, href: string, slug: string) => {
    // Let new-tab clicks and reduced-motion users through untouched.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    e.preventDefault()
    setClearing(slug)
    setTimeout(() => router.push(href), 300)
  }

  return (
    <div className="space-y-12">
      {groups.map(g => (
        <section key={g.id} aria-labelledby={`level-${g.id}`}>
          <h3 id={`level-${g.id}`} className="mb-4 flex items-baseline gap-3 font-mono text-sm text-muted">
            <span className="text-accent">
              {level} {g.level}
            </span>
            <span className="text-fg">{g.title}</span>
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {projects
              .filter(p => p.group === g.id)
              .map(p => {
                const color = PIECES[p.piece].color
                const href = `/${lang}/work/${p.slug}`
                return (
                  <li key={p.slug} id={`work-${p.slug}`} className="reveal scroll-mt-24">
                    <Link
                      href={href}
                      onClick={e => open(e, href, p.slug)}
                      style={{ '--c': color } as React.CSSProperties}
                      className={`group relative block h-full overflow-hidden rounded-md border-2 border-[var(--c)]/40 bg-panel transition hover:-translate-y-1 hover:border-[var(--c)] hover:shadow-[0_0_28px_-4px_var(--c)] ${clearing === p.slug ? 'clearing' : ''}`}
                    >
                      <Image
                        src={`/images/work/${p.slug}_preview.png`}
                        alt=""
                        width={720}
                        height={378}
                        sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
                        className="aspect-[720/378] w-full object-cover opacity-60 grayscale transition duration-500 group-hover:opacity-100 group-hover:grayscale-0"
                      />
                      <div className="space-y-1 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold">{p.title}</span>
                          <PieceIcon piece={p.piece} size={6} />
                        </div>
                        <p className="font-mono text-xs text-muted">{p.year}</p>
                        <p className="text-sm text-muted">{p.summary}</p>
                      </div>
                    </Link>
                  </li>
                )
              })}
          </ul>
        </section>
      ))}
    </div>
  )
}
