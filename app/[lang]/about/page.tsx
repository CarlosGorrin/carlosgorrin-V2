import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDict, hasLocale } from '@/lib/i18n'
import { links } from '@/lib/projects'

export async function generateMetadata({ params }: PageProps<'/[lang]/about'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = getDict(lang)
  return { title: t.nav.about, description: t.meta.aboutDescription }
}

const ROMAN = ['I', 'II', 'III']

export default async function About({ params }: PageProps<'/[lang]/about'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const { about: c, stack } = getDict(lang)
  const credits = [
    [c.credits.directed, 'Carlos Gorrin'],
    [c.credits.location, 'Caracas · Buenos Aires'],
    [c.credits.starring, stack.main],
    [c.credits.typography, 'Space Grotesk · JetBrains Mono']
  ]

  return (
    <div className="grain">
      <header className="letterbox relative -mt-16 flex min-h-[60dvh] items-center overflow-hidden bg-black">
        <div className="mx-auto w-full max-w-5xl px-4 py-24">
          <div>
            <p className="mb-6 font-mono text-xs tracking-[0.3em] text-muted uppercase">{c.kicker}</p>
            <h1 className="text-5xl font-bold tracking-tight sm:text-7xl">{c.title}</h1>
          </div>
        </div>
      </header>

      <ol className="mx-auto max-w-5xl space-y-16 px-4 py-20">
        {c.acts.map((a, i) => (
          <li key={a.title} className="reveal grid gap-3 border-l border-line pl-6 sm:grid-cols-[14rem_1fr] sm:gap-8">
            <div>
              <p className="font-mono text-xs tracking-widest text-muted uppercase">
                {c.act} {ROMAN[i]}
              </p>
              <h2 className="text-3xl font-semibold tracking-tight">{a.title}</h2>
            </div>
            <div className="space-y-4">
              <p className="max-w-2xl text-base leading-relaxed text-fg/90 sm:text-lg">{a.text}</p>
              <p className="text-lg font-medium">
                <span aria-hidden className="text-accent">
                  —{' '}
                </span>
                {a.takeaway}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <section aria-labelledby="how" className="reveal mx-auto max-w-5xl px-4 pb-20">
        <h2 id="how" className="mb-6 font-mono text-sm text-muted">
          {c.howTitle}
        </h2>
        <ul className="grid gap-6 sm:grid-cols-3">
          {c.how.map(x => (
            <li key={x.title} className="space-y-2 border-t border-line pt-4">
              <p className="text-lg font-semibold">{x.title}</p>
              <p className="text-muted">{x.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex flex-wrap items-center gap-4">
          <p className="text-2xl font-semibold">
            <span aria-hidden className="text-accent">
              —{' '}
            </span>
            {c.talk}
          </p>
          <ul className="flex flex-wrap gap-3">
            {links.map(l => (
              <li key={l.href}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex gap-2 rounded border border-line px-4 py-2 transition hover:border-accent hover:text-accent"
                >
                  <span className="text-muted">{l.label}</span> {l.handle}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="off-screen" className="reveal mx-auto max-w-5xl px-4 pb-20">
        <h2 id="off-screen" className="mb-6 font-mono text-sm text-muted">
          {c.interestsTitle}
        </h2>
        <ul className="grid gap-6 sm:grid-cols-3">
          {c.interests.map(x => (
            <li key={x.label} className="space-y-2 border-t border-line pt-4">
              <p className="font-semibold">{x.label}</p>
              <p className="text-muted">{x.line}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label={c.creditsLabel} className="relative h-96 overflow-hidden bg-black">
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
            <dt className="font-mono text-xs tracking-[0.3em] text-muted uppercase">{c.fin}</dt>
          </div>
        </dl>
      </section>
    </div>
  )
}
