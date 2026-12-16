import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Game from '@/components/Game'
import { getDict, hasLocale } from '@/lib/content'

export async function generateMetadata({ params }: PageProps<'/[lang]/play'>): Promise<Metadata> {
  const { lang } = await params
  return hasLocale(lang) ? { title: getDict(lang).play.title, robots: { index: false } } : {}
}

export default async function Play({ params }: PageProps<'/[lang]/play'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDict(lang).play
  return (
    <div className="mx-auto max-w-5xl px-4 py-4 sm:py-10">
      <h1 className="mb-3 text-center font-mono sm:mb-8 text-sm tracking-[0.3em] text-accent uppercase">{t.heading}</h1>
      <Game t={t} />
    </div>
  )
}
