import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import PieceIcon from '@/components/PieceIcon'
import { getDict, getProjects, hasLocale, locales, type Img } from '@/lib/content'
import { PIECES } from '@/lib/tetris.mjs'

export function generateStaticParams() {
  return getProjects(locales[0]).map(p => ({ slug: p.slug }))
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

export default function CaseStudy(props: PageProps<'/[lang]/work/[slug]'>) {
  return (
    <Suspense fallback={<div className="-mt-16 min-h-[70dvh] bg-black" />}>
      <Scene params={props.params} />
    </Suspense>
  )
}

async function Scene({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDict(lang).work
  const projects = getProjects(lang)
  const i = projects.findIndex(p => p.slug === slug)
  if (i < 0) notFound()
  const p = projects[i]
  const prev = projects[(i - 1 + projects.length) % projects.length]
  const next = projects[(i + 1) % projects.length]
  const color = PIECES[p.piece].color

  return (
    <article className="grain">
      <header className="letterbox relative -mt-16 flex min-h-[70dvh] items-center overflow-hidden bg-black">
        <div className="mx-auto w-full max-w-5xl px-4 py-24">
          <p className="mb-6 flex items-center gap-3 font-mono text-xs tracking-[0.3em] text-muted uppercase">
            <PieceIcon piece={p.piece} size={6} />
            {t.scene} {pad(i + 1)} / {pad(projects.length)}
          </p>
          <h1 className="text-5xl font-bold tracking-tight sm:text-7xl" style={{ color }}>
            {p.title}
          </h1>
          <p className="mt-4 font-mono text-sm text-muted">{p.year}</p>
          <p className="mt-8 max-w-2xl text-xl leading-relaxed text-fg/90">{p.summary}</p>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-16 px-4 py-16">
        <section className="reveal grid gap-8 md:grid-cols-[1fr_18rem]">
          <div className="space-y-4 text-lg leading-relaxed">
            {p.body.map(t => (
              <p key={t}>{t}</p>
            ))}
          </div>
          <dl className="space-y-4 border-l border-line pl-6 font-mono text-sm">
            <div>
              <dt className="text-xs tracking-widest text-muted uppercase">{t.credits}</dt>
              <dd>Carlos Gonzalo Gorrin</dd>
            </div>
            {p.platform && (
              <div>
                <dt className="text-xs tracking-widest text-muted uppercase">{t.platform}</dt>
                <dd>{p.platform}</dd>
              </div>
            )}
            <div>
              <dt className="text-xs tracking-widest text-muted uppercase">{t.stack}</dt>
              <dd className="leading-relaxed">{p.stack}</dd>
            </div>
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

        <nav aria-label={t.moreScenes} className="grid gap-3 border-t border-line pt-8 font-mono text-sm sm:grid-cols-2">
          <Link href={`/${lang}/work/${prev.slug}`} className="rounded border border-line p-4 hover:border-accent">
            <span className="text-muted">{t.prev}</span>
            <span className="mt-1 block text-fg">{prev.title}</span>
          </Link>
          <Link href={`/${lang}/work/${next.slug}`} className="rounded border border-line p-4 text-right hover:border-accent">
            <span className="text-muted">{t.next}</span>
            <span className="mt-1 block text-fg">{next.title}</span>
          </Link>
        </nav>
      </div>
    </article>
  )
}
