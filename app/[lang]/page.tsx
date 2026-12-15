import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import Greeting from '@/components/Greeting'
import StackName from '@/components/StackName'
import WorkBoard from '@/components/WorkBoard'
import { getBoardProjects, getDict, groups, hasLocale, links } from '@/lib/content'

export async function generateMetadata({ params }: PageProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params
  return hasLocale(lang) ? { title: { absolute: getDict(lang).home.tabTitle } } : {}
}

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDict(lang)
  const board = getBoardProjects(lang).map(({ slug, title, group, piece, year, summary }) => ({ slug, title, group, piece, year, summary }))

  return (
    <div className="mx-auto max-w-5xl space-y-24 px-4">
      <section className="flex min-h-[80dvh] flex-col justify-center gap-8 py-12">
        <Greeting lines={t.home.hello} />
        <h1 className="[view-timeline-name:--hero]">
          <span className="sr-only">Carlos Gonzalo Gorrin</span>
          <StackName variant="lean" />
        </h1>
        <div className="flex items-center gap-4">
          <Image
            src="/images/carlos-illustration.jpg"
            alt="Carlos Gorrin"
            width={64}
            height={64}
            className="rounded-md border-2 border-line"
          />
          <p className="text-lg text-muted sm:text-xl">
            {t.home.role[0]} <span className="text-line">/</span> {t.home.role[1]}
          </p>
        </div>
      </section>

      <section aria-labelledby="intro" className="reveal grid gap-6 md:grid-cols-[12rem_1fr]">
        <h2 id="intro" className="font-mono text-sm text-muted">
          {t.home.introTitle}
        </h2>
        <div className="space-y-4 text-lg leading-relaxed">
          {t.intro.map(p => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
        </div>
      </section>

      <section id="work" aria-labelledby="work-title" className="scroll-mt-20">
        <h2 id="work-title" className="mb-8 font-mono text-sm text-muted">
          {t.home.boardTitle}
        </h2>
        <WorkBoard
          lang={lang}
          level={t.groups.level}
          groups={groups.map(g => ({ ...g, title: t.groups[g.id] }))}
          projects={board}
        />
      </section>

      <section aria-labelledby="stack" className="reveal grid gap-6 md:grid-cols-[12rem_1fr]">
        <h2 id="stack" className="font-mono text-sm text-muted">
          {t.home.stackTitle}
        </h2>
        <div className="space-y-4 leading-relaxed">
          <p className="text-lg">{t.stack.main}.</p>
          <p className="text-muted">
            {t.home.alsoWorked} {t.stack.also}.
          </p>
        </div>
      </section>

      <section aria-labelledby="online" className="reveal grid gap-6 md:grid-cols-[12rem_1fr]">
        <h2 id="online" className="font-mono text-sm text-muted">
          {t.home.onlineTitle}
        </h2>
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
      </section>
    </div>
  )
}
