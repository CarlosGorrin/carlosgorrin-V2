import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import PieceIcon from '@/components/PieceIcon'
import { getBoardProjects, getDict, getProjects, hasLocale, locales, type Dict, type Img, type Project } from '@/lib/content'
import { PIECES } from '@/lib/tetris.mjs'

export function generateStaticParams() {
  return getBoardProjects(locales[0]).map(p => ({ slug: p.slug }))
}

export async function generateMetadata(props: PageProps<'/[lang]/work/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await props.params
  const p = hasLocale(lang) && getProjects(lang).find(p => p.slug === slug)
  return p ? { title: p.title, description: p.summary } : {}
}

const pad = (n: number) => String(n).padStart(2, '0')

function Shot({ img, alt, sizes }: { img: Img; alt: string; sizes: string }) {
  return (
    <Image
      src={img.src}
      width={img.w}
      height={img.h}
      alt={alt}
      sizes={sizes}
      className="h-auto w-full rounded border border-line bg-panel"
    />
  )
}

type T = Dict['work']

function Details({ p, t }: { p: Project; t: T }) {
  return (
    <section className="reveal grid gap-8 md:grid-cols-[1fr_18rem]">
      <div className="space-y-4 text-base leading-relaxed sm:text-lg">
        {p.body.map(t => (
          <p key={t}>{t}</p>
        ))}
      </div>
      <dl className="space-y-4 border-l border-line pl-6 font-mono text-sm">
        {p.role && (
          <div>
            <dt className="text-xs tracking-widest text-muted uppercase">{t.role}</dt>
            <dd className="leading-relaxed">{p.role}</dd>
          </div>
        )}
        {p.platform && (
          <div>
            <dt className="text-xs tracking-widest text-muted uppercase">{t.platform}</dt>
            <dd>{p.platform}</dd>
          </div>
        )}
        {p.stack && (
          <div>
            <dt className="text-xs tracking-widest text-muted uppercase">{t.stack}</dt>
            <dd className="leading-relaxed">{p.stack}</dd>
          </div>
        )}
        {p.website && (
          <div>
            <dt className="text-xs tracking-widest text-muted uppercase">{t.website}</dt>
            <dd>
              <a href={p.website} target="_blank" rel="noreferrer" className="break-all text-accent hover:underline">
                {p.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')} ↗
              </a>
            </dd>
          </div>
        )}
      </dl>
    </section>
  )
}

function Reel({ p, t }: { p: Project; t: T }) {
  return (
    <section aria-label={t.screenshots} className="space-y-10">
      {p.reel.map((frame, n) => (
        <figure key={n} className="reveal">
          {Array.isArray(frame) ? (
            <div className="mx-auto grid max-w-2xl grid-cols-2 gap-4">
              {frame.map(img => (
                <Shot key={img.src} img={img} alt={`${p.title} ${t.onMobile}`} sizes="(min-width: 672px) 336px, 50vw" />
              ))}
            </div>
          ) : (
            <Shot img={frame} alt={`${p.title} ${t.screenshot}`} sizes="(min-width: 1024px) 992px, 100vw" />
          )}
          <figcaption className="mt-2 font-mono text-xs text-muted">
            {t.frame} {pad(n + 1)}
          </figcaption>
        </figure>
      ))}
    </section>
  )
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
  const t = getDict(lang).work
  const back = getDict(lang).nav.work
  const labTitle = getDict(lang).groups.lab
  const all = getProjects(lang)
  const projects = getBoardProjects(lang)
  const own = all.find(p => p.slug === slug)
  if (!own) notFound()
  // Projects folded into a compilation keep their old URL working: send them to their spot on its page.
  const home = all.find(c => c.parts?.includes(slug))
  if (home) redirect(`/${lang}/work/${home.slug}#${slug}`)
  const i = projects.indexOf(projects.find(p => p.slug === slug)!)
  const p = projects[i]
  const prev = projects[(i - 1 + projects.length) % projects.length]
  // The last scene hands off to the Lab instead of looping back to the first.
  const next = i === projects.length - 1 ? { href: `/${lang}#lab`, title: labTitle } : { href: `/${lang}/work/${projects[i + 1].slug}`, title: projects[i + 1].title }
  const color = PIECES[p.piece].color

  return (
    <article className="grain">
      <header className="letterbox relative -mt-16 flex items-center overflow-hidden bg-black sm:min-h-[70dvh]">
        <div className="mx-auto w-full max-w-5xl px-4 pt-24 pb-12 sm:py-24">
          <p className="mb-6 flex items-center gap-3 font-mono text-xs tracking-[0.3em] text-muted uppercase">
            {/* Back to this project's card on the board; the label only shows as a tooltip. */}
            <Link
              href={`/${lang}#work-${p.slug}`}
              aria-label={back}
              className="group/back relative -m-2 p-2 tracking-normal text-muted transition-colors hover:text-fg focus-visible:text-fg"
            >
              <span aria-hidden className="inline-block transition-transform duration-200 group-hover/back:-translate-x-0.5 motion-reduce:transition-none">
                ←
              </span>
              <span
                aria-hidden
                className="pointer-events-none absolute top-full left-0 mt-1 rounded border border-line bg-panel px-2 py-1 whitespace-nowrap normal-case text-fg opacity-0 transition-opacity group-hover/back:opacity-100 group-focus-visible/back:opacity-100"
              >
                {back}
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
        {p.parts ? (
          <>
            <div className="reveal space-y-4 text-base leading-relaxed sm:text-lg">
              {p.body.map(b => (
                <p key={b}>{b}</p>
              ))}
            </div>
            {p.parts.map(slug => all.find(x => x.slug === slug)!).map(part => (
              <section key={part.slug} id={part.slug} aria-labelledby={`${part.slug}-title`} className="scroll-mt-20 space-y-10 border-t border-line pt-12">
                <div className="reveal">
                  <h2 id={`${part.slug}-title`} className="flex items-center gap-3 text-3xl font-bold tracking-tight sm:text-4xl" style={{ color: PIECES[part.piece].color }}>
                    <PieceIcon piece={part.piece} size={6} />
                    {part.title}
                  </h2>
                  <p className="mt-2 font-mono text-sm text-muted">{part.year}</p>
                  <p className="mt-4 max-w-2xl text-lg leading-relaxed text-fg/90 sm:text-xl">{part.summary}</p>
                </div>
                <Details p={part} t={t} />
                <Reel p={part} t={t} />
              </section>
            ))}
          </>
        ) : (
          <>
            <Details p={p} t={t} />
            {p.case?.map(c => (
              <section key={c.title} className="reveal grid gap-4 border-t border-line pt-10 md:grid-cols-[14rem_1fr] md:gap-8">
                <h2 className="font-mono text-sm tracking-widest uppercase" style={{ color }}>
                  {c.title}
                </h2>
                <div className="space-y-4 text-base leading-relaxed sm:text-lg">
                  {c.text.map(x => (
                    <p key={x}>{x}</p>
                  ))}
                </div>
              </section>
            ))}
            <Reel p={p} t={t} />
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
