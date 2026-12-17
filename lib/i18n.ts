import { notFound } from 'next/navigation'
import en from '@/content/en.json'
import es from '@/content/es.json'
import { locales, type Locale } from './site'

export { locales, type Locale }

// All copy lives in content/<locale>.json, one file per language with the same shape (lib/content.test.mjs checks it).
export type Dict = typeof en
const dicts: Record<Locale, Dict> = { en, es }

export const hasLocale = (l: string): l is Locale => (locales as readonly string[]).includes(l)
export const getDict = (l: Locale): Dict => dicts[l]

// For pages under /[lang]: the validated locale, or a 404.
export async function pageLocale(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  return lang
}
