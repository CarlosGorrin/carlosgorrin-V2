'use client'

import Image from 'next/image'
import Link from 'next/link'
import type { Project } from '@/lib/content'
import { PIECES } from '@/lib/tetris.mjs'
import PieceIcon from './PieceIcon'
import { useClearing } from './useClearing'

type Props = {
  lang: string
  groups: { id: string; title: string }[]
  projects: Pick<Project, 'slug' | 'title' | 'group' | 'piece' | 'year' | 'summary'>[]
}

export default function WorkBoard({ lang, groups, projects }: Props) {
  const { clearing, open } = useClearing()

  return (
    <div className="space-y-12">
      {groups.map(g => (
        <section key={g.id} aria-labelledby={`group-${g.id}`}>
          <h3 id={`group-${g.id}`} className="mb-4 font-mono text-sm text-fg">
            {g.title}
          </h3>
          <ul className="grid gap-6 sm:grid-cols-2 sm:gap-3 lg:grid-cols-3">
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
                      data-card
                      style={{ '--c': color } as React.CSSProperties}
                      className={`group relative block h-full overflow-hidden rounded-md border-2 border-[var(--c)]/40 bg-panel transition hover:-translate-y-1 hover:border-[var(--c)] hover:shadow-[0_0_28px_-4px_var(--c)] data-active:-translate-y-1 data-active:border-[var(--c)] data-active:shadow-[0_0_28px_-4px_var(--c)] motion-reduce:transition-none ${clearing === p.slug ? 'clearing' : ''}`}
                    >
                      <Image
                        src={`/images/work/${p.slug}_preview.png`}
                        alt=""
                        width={720}
                        height={378}
                        sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
                        className="aspect-[720/378] w-full object-cover opacity-60 grayscale transition duration-500 group-hover:opacity-100 group-hover:grayscale-0 group-data-active:opacity-100 group-data-active:grayscale-0 motion-reduce:transition-none"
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
