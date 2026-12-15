import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import BackLink from '@/components/BackLink'
import { getDict, hasLocale } from '@/lib/content'
import Radar from './Radar'

export async function generateMetadata({ params }: PageProps<'/[lang]/lab/radar'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = getDict(lang).radar
  return { title: `${t.title} · ${getDict(lang).groups.lab}`, description: t.metaDescription }
}

export default async function RadarLab({ params }: PageProps<'/[lang]/lab/radar'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDict(lang).radar
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <BackLink href={`/${lang}#lab-radar`} label={getDict(lang).nav.work} />
          <h1 className="text-4xl font-semibold">{t.title}</h1>
          <p className="max-w-xl text-base text-muted sm:text-lg">{t.intro}</p>
        </div>
        <p className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">{t.badge}</p>
      </header>
      <Radar t={t} lang={lang} />
    </div>
  )
}
