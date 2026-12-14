import Link from 'next/link'
import { lang as getLang } from 'next/root-params'
import { getDict, hasLocale, locales } from '@/lib/content'

export default async function NotFound() {
  const raw = await getLang()
  const lang = hasLocale(raw) ? raw : locales[0]
  const t = getDict(lang).notFound
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-5xl flex-col items-center justify-center gap-6 px-4 text-center">
      <p className="font-mono text-sm text-muted">404</p>
      <h1 className="text-5xl font-bold tracking-tight">GAME OVER</h1>
      <p className="text-muted">{t.text}</p>
      <div className="flex gap-3 font-mono text-sm">
        <Link href={`/${lang}`} className="rounded border border-accent px-4 py-2 text-accent hover:bg-accent hover:text-black">
          {t.continue}
        </Link>
        <Link href={`/${lang}/play`} className="rounded border border-line px-4 py-2 hover:border-accent">
          {t.insertCoin}
        </Link>
      </div>
    </div>
  )
}
