import type { Metadata } from 'next'
import { Instrument_Serif, Newsreader } from 'next/font/google'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getDict, hasLocale } from '@/lib/content'
import Anatomy from './Anatomy'
import './anatomy.css'

const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-an-serif' })
const text = Newsreader({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--font-an-text' })

export async function generateMetadata({ params }: PageProps<'/[lang]/lab/anatomy'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const t = getDict(lang).anatomy
  return { title: `${t.title} · Lab`, description: t.metaDescription }
}

export default async function AnatomyLab({ params }: PageProps<'/[lang]/lab/anatomy'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDict(lang).anatomy
  return (
    <div className={`anatomy ${serif.variable} ${text.variable}`}>
      <header className="mx-auto max-w-7xl px-5 pt-10 pb-16 sm:pt-14 lg:pb-24">
        <div className="flex items-baseline justify-between gap-4 border-b border-(--an-ink) pb-3">
          <Link href={`/${lang}#lab-anatomy`} className="an-mono text-xs tracking-wider text-(--an-ink) uppercase hover:text-(--an-red-text)">
            ← {getDict(lang).nav.work}
          </Link>
          <p className="an-mono text-xs tracking-wider text-(--an-red-text) uppercase">{t.kicker}</p>
        </div>
        <h1 className="an-serif mt-10 max-w-5xl text-6xl leading-[0.92] tracking-[-0.02em] sm:text-8xl lg:text-[9.5rem]">
          {t.title}
        </h1>
        <div className="mt-10 grid gap-6 border-t border-(--an-rule) pt-6 lg:grid-cols-[1fr_20rem]">
          <p className="max-w-2xl text-xl leading-snug italic sm:text-2xl">{t.dek}</p>
          <p className="an-mono self-end text-xs leading-relaxed text-(--an-muted)">{t.note}</p>
        </div>
      </header>
      <Anatomy t={t} lang={lang} />
    </div>
  )
}
