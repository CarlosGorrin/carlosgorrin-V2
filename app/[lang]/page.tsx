import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import CenterActive from '@/components/CenterActive'
import LabCards from '@/components/LabCards'
import StackName from '@/components/StackName'
import WorkBoard from '@/components/WorkBoard'
import { getDict, hasLocale } from '@/lib/i18n'
import { getBoardProjects, groups, links } from '@/lib/projects'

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
      <section className="space-y-10 pt-16 pb-4">
        {/* The name shows once on the home: this wordmark (one line, two on phones); the nav keeps only the mark. */}
        <h1 id="hero-name">
          <span className="sr-only">Carlos Gorrin</span>
          <span className="hidden sm:block">
            <StackName variant="lean" lines="inline" />
          </span>
          <span className="sm:hidden">
            <StackName variant="lean" />
          </span>
        </h1>
        <div className="flex items-start gap-5">
          <Image
            src="/images/carlos-illustration.jpg"
            alt=""
            width={56}
            height={56}
            className="mt-1 hidden rounded-md border-2 border-line sm:block"
          />
          <div className="space-y-4">
            <p className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">{t.home.headline}</p>
            <p className="max-w-2xl text-base text-pretty text-muted sm:text-xl">{t.home.sub}</p>
          </div>
        </div>
      </section>

      <section id="work" aria-labelledby="work-title" className="scroll-mt-20">
        <h2 id="work-title" className="font-mono text-sm text-muted">
          {t.home.boardTitle}
        </h2>
        <p className="mt-2 mb-8 text-muted">{t.home.boardNote}</p>
        <WorkBoard lang={lang} groups={groups.map(id => ({ id, title: t.groups[id] }))} projects={board} />
        {/* Lab is Work's third group; same heading as the board's groups. */}
        <section id="lab" aria-labelledby="group-lab" className="mt-12 scroll-mt-20">
          <h3 id="group-lab" className="mb-4 font-mono text-sm text-fg">
            {t.groups.lab}
          </h3>
          <LabCards lang={lang} t={t.lab} />
        </section>
        <CenterActive />
      </section>

      <section aria-labelledby="intro" className="reveal grid gap-6 md:grid-cols-[12rem_1fr]">
        <h2 id="intro" className="font-mono text-sm text-muted">
          {t.home.introTitle}
        </h2>
        <div className="space-y-4 text-base leading-relaxed sm:text-lg">
          {t.intro.map(p => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
        </div>
      </section>

      <section aria-labelledby="stack" className="reveal grid gap-6 md:grid-cols-[12rem_1fr]">
        <h2 id="stack" className="font-mono text-sm text-muted">
          {t.home.stackTitle}
        </h2>
        <div className="space-y-4 leading-relaxed">
          <p>{t.stack.lead}</p>
          <p className="text-base sm:text-lg">{t.stack.main}.</p>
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
