import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import Details from '@/components/case/Details'
import Prose from '@/components/case/Prose'
import Reel, { pad } from '@/components/case/Reel'
import PieceIcon from '@/components/PieceIcon'
import { getDict, hasLocale, locales } from '@/lib/i18n'
import { getBoardProjects, getProjects } from '@/lib/projects'
import { PIECES } from '@/lib/tetris.mjs'

export function generateStaticParams() {
  return getBoardProjects(locales[0]).map(p => ({ slug: p.slug }))
}

export async function generateMetadata(props: PageProps<'/[lang]/work/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await props.params
  const p = hasLocale(lang) && getProjects(lang).find(p => p.slug === slug)
  return p ? { title: p.title, description: p.summary } : {}
}

export default function CaseStudy(props: PageProps<'/[lang]/work/[slug]'>) {
  return (
    <Suspense fallback={<div className="-mt-16 min-h-[50dvh] bg-black sm:min-h-[70dvh]" />}>
      <Scene params={props.params} />
    </Suspense>
  )
}

async function Scene({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params
  if (!hasLocale(lang)) notFound()
  const d = getDict(lang)
  const t = d.work
  const all = getProjects(lang)
  const projects = getBoardProjects(lang)
  // Only board projects have a page; folded-in ones are redirected to their compilation by next.config.ts.
  const i = projects.findIndex(p => p.slug === slug)
  if (i < 0) notFound()
  const p = projects[i]
  const prev = projects[(i - 1 + projects.length) % projects.length]
  // The last scene hands off to the Lab instead of looping back to the first.
  const next =
    i === projects.length - 1
      ? { href: `/${lang}#lab`, title: d.groups.lab }
      : { href: `/${lang}/work/${projects[i + 1].slug}`, title: projects[i + 1].title }
  const color = PIECES[p.piece].color
  // A compilation's projects, in the order it lists them.
  const parts = (p.parts ?? []).flatMap(slug => all.filter(x => x.slug === slug))

  return (
    <article className="grain">
      <header className="letterbox relative -mt-16 flex items-center overflow-hidden bg-black sm:min-h-[70dvh]">
        <div className="mx-auto w-full max-w-5xl px-4 pt-24 pb-12 sm:py-24">
          <p className="mb-6 flex items-center gap-3 font-mono text-xs tracking-[0.3em] text-muted uppercase">
            {/* Back to this project's card on the board; the label only shows as a tooltip. */}
            <Link
              href={`/${lang}#work-${p.slug}`}
              aria-label={d.nav.work}
              className="group/back relative -m-2 p-2 tracking-normal text-muted transition-colors hover:text-fg focus-visible:text-fg"
            >
              <span
                aria-hidden
                className="inline-block transition-transform duration-200 group-hover/back:-translate-x-0.5 motion-reduce:transition-none"
              >
                ←
              </span>
              <span
                aria-hidden
                className="pointer-events-none absolute top-full left-0 mt-1 rounded border border-line bg-panel px-2 py-1 whitespace-nowrap text-fg normal-case opacity-0 transition-opacity group-hover/back:opacity-100 group-focus-visible/back:opacity-100"
              >
                {d.nav.work}
              </span>
            </Link>
            <PieceIcon piece={p.piece} size={6} />
            {t.scene} {pad(i + 1)} / {pad(projects.length)}
          </p>
          <h1 className="text-5xl font-bold tracking-tight sm:text-7xl" style={{ color }}>
            {p.title}
          </h1>
          <p className="mt-4 font-mono text-sm text-muted">{p.year}</p>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-fg/90 sm:mt-8 sm:text-xl">{p.summary}</p>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-16 px-4 pt-8 pb-16 sm:py-16">
        {parts.length ? (
          <>
            <Prose text={p.body} className="reveal" />
            {parts.map(part => (
              <section
                key={part.slug}
                id={part.slug}
                aria-labelledby={`${part.slug}-title`}
                className="scroll-mt-20 space-y-10 border-t border-line pt-12"
              >
                <div className="reveal">
                  <h2
                    id={`${part.slug}-title`}
                    className="flex items-center gap-3 text-3xl font-bold tracking-tight sm:text-4xl"
                    style={{ color: PIECES[part.piece].color }}
                  >
                    <PieceIcon piece={part.piece} size={6} />
                    {part.title}
                  </h2>
                  <p className="mt-2 font-mono text-sm text-muted">{part.year}</p>
                  <p className="mt-4 max-w-2xl text-lg leading-relaxed text-fg/90 sm:text-xl">{part.summary}</p>
                </div>
                <Details project={part} t={t} />
                <Reel project={part} t={t} />
              </section>
            ))}
          </>
        ) : (
          <>
            <Details project={p} t={t} />
            {p.case?.map(c => (
              <section key={c.title} className="reveal grid gap-4 border-t border-line pt-10 md:grid-cols-[14rem_1fr] md:gap-8">
                <h2 className="font-mono text-sm tracking-widest uppercase" style={{ color }}>
                  {c.title}
                </h2>
                <Prose text={c.text} />
              </section>
            ))}
            <Reel project={p} t={t} />
          </>
        )}

        <nav aria-label={t.moreScenes} className="grid gap-3 border-t border-line pt-8 font-mono text-sm sm:grid-cols-2">
          <Link href={`/${lang}/work/${prev.slug}`} className="rounded border border-line p-4 hover:border-accent">
            <span className="text-muted">{t.prev}</span>
            <span className="mt-1 block text-fg">{prev.title}</span>
          </Link>
          <Link href={next.href} className="rounded border border-line p-4 text-right hover:border-accent">
            <span className="text-muted">{t.next}</span>
            <span className="mt-1 block text-fg">{next.title}</span>
          </Link>
        </nav>
      </div>
    </article>
  )
}
