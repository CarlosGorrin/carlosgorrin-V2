import type { Metadata } from 'next'
import { chapters, interests, links, stack } from '@/lib/content'
import { PIECES, TYPES } from '@/lib/tetris.mjs'

export const metadata: Metadata = { title: 'Story', description: 'From Caracas to Buenos Aires: the story so far.' }

const colors = TYPES.map(t => PIECES[t as keyof typeof PIECES].color)

const credits = [
  ['Written & Directed by', 'Carlos Gonzalo Gorrin'],
  ['Filmed on location in', 'Caracas · Buenos Aires'],
  ['Starring', stack.main],
  ['Featuring', stack.also],
  ['Find me at', links.map(l => l.handle).join(' · ')]
]

export default function Story() {
  return (
    <div className="grain">
      <header className="letterbox relative -mt-16 flex min-h-[60dvh] items-center overflow-hidden bg-black">
        <div className="mx-auto w-full max-w-5xl px-4 py-24">
          <p className="mb-6 font-mono text-xs tracking-[0.3em] text-muted uppercase">A film in {chapters.length} chapters</p>
          <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">The Story So Far</h1>
        </div>
      </header>

      <ol className="mx-auto max-w-5xl space-y-6 px-4 py-16">
        {chapters.map((c, i) => (
          <li
            key={c.title}
            className="reveal grid gap-2 border-l-4 py-4 pl-6 sm:grid-cols-[14rem_1fr] sm:gap-8"
            style={{ borderColor: colors[i % colors.length] }}
          >
            <div>
              <p className="font-mono text-xs tracking-widest text-muted uppercase">Chapter {String(i + 1).padStart(2, '0')}</p>
              <h2 className="text-2xl font-semibold">{c.title}</h2>
            </div>
            <p className="text-lg leading-relaxed text-fg/90 sm:pt-5">{c.text}</p>
          </li>
        ))}
      </ol>

      <section aria-labelledby="interests" className="reveal mx-auto max-w-5xl px-4 pb-16">
        <h2 id="interests" className="mb-4 font-mono text-sm text-muted">
          Interests
        </h2>
        <ul className="flex flex-wrap gap-2">
          {interests.map(t => (
            <li key={t.label}>
              {t.href ? (
                <a
                  href={t.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block rounded border border-accent px-3 py-1 text-accent hover:bg-accent hover:text-black"
                >
                  {t.label} ↗
                </a>
              ) : (
                <span className="inline-block rounded border border-line px-3 py-1">{t.label}</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Credits" className="relative h-96 overflow-hidden bg-black">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-gradient-to-b from-black" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-black" />
        <dl className="credits mx-auto max-w-xl space-y-10 px-4 pb-24 text-center">
          {credits.map(([role, name]) => (
            <div key={role}>
              <dt className="font-mono text-xs tracking-[0.3em] text-muted uppercase">{role}</dt>
              <dd className="mt-2 text-lg">{name}</dd>
            </div>
          ))}
          <div>
            <dt className="font-mono text-xs tracking-[0.3em] text-muted uppercase">Fin</dt>
          </div>
        </dl>
      </section>
    </div>
  )
}
