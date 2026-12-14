import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDict, hasLocale, links } from '@/lib/content'
import { fill } from '@/lib/fill'
import { PIECES, TYPES } from '@/lib/tetris.mjs'

export async function generateMetadata({ params }: PageProps<'/[lang]/story'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = getDict(lang)
  return { title: t.nav.story, description: t.meta.storyDescription }
}

const colors = TYPES.map(t => PIECES[t as keyof typeof PIECES].color)

export default async function Story({ params }: PageProps<'/[lang]/story'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const { chapters, interests, stack, story: t } = getDict(lang)
  const credits = [
    [t.credits.directed, 'Carlos Gonzalo Gorrin'],
    [t.credits.location, 'Caracas · Buenos Aires'],
    [t.credits.starring, stack.main],
    [t.credits.featuring, stack.also],
    [t.credits.findMe, links.map(l => l.handle).join(' · ')]
  ]
  return (
    <div className="grain">
      <header className="letterbox relative -mt-16 flex min-h-[60dvh] items-center overflow-hidden bg-black">
        <div className="mx-auto w-full max-w-5xl px-4 py-24">
          <p className="mb-6 font-mono text-xs tracking-[0.3em] text-muted uppercase">{fill(t.kicker, { n: chapters.length })}</p>
          <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">{t.title}</h1>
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
              <p className="font-mono text-xs tracking-widest text-muted uppercase">
                {t.chapter} {String(i + 1).padStart(2, '0')}
              </p>
              <h2 className="text-2xl font-semibold">{c.title}</h2>
            </div>
            <p className="text-lg leading-relaxed text-fg/90 sm:pt-5">{c.text}</p>
          </li>
        ))}
      </ol>

      <section aria-labelledby="interests" className="reveal mx-auto max-w-5xl px-4 pb-16">
        <h2 id="interests" className="mb-4 font-mono text-sm text-muted">
          {t.interestsTitle}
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

      <section aria-label={t.creditsLabel} className="relative h-96 overflow-hidden bg-black">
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
            <dt className="font-mono text-xs tracking-[0.3em] text-muted uppercase">{t.fin}</dt>
          </div>
        </dl>
      </section>
    </div>
  )
}
