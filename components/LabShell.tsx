import type { Metadata } from 'next'
import BackLink from './BackLink'
import { getDict, hasLocale, type Dict, type Locale } from '@/lib/i18n'

type Props = { lang: Locale; id: string; t: { title: string; intro: string; badge: string }; children: React.ReactNode }

// The frame for Lab experiments that live inside the site's own look: back to their card, title, intro and a badge.
export default function LabShell({ lang, id, t, children }: Props) {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <BackLink href={`/${lang}#lab-${id}`} label={getDict(lang).nav.work} />
          <h1 className="text-4xl font-semibold">{t.title}</h1>
          <p className="max-w-xl text-base text-muted sm:text-lg">{t.intro}</p>
        </div>
        <p className="rounded-full border border-line px-3 py-1 font-mono text-xs text-muted">{t.badge}</p>
      </header>
      {children}
    </div>
  )
}

// Lab pages are titled "<experiment> · Lab" in the reader's language.
export async function labMetadata(
  params: Promise<{ lang: string }>,
  pick: (d: Dict) => { title: string; metaDescription: string }
): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const d = getDict(lang)
  const t = pick(d)
  return { title: `${t.title} · ${d.groups.lab}`, description: t.metaDescription }
}
