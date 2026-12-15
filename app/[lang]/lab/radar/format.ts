import type { Dict, Locale } from '@/lib/content'

export type RadarDict = Dict['radar']

export const percent = (lang: Locale, n: number) =>
  new Intl.NumberFormat(lang, { style: 'percent', maximumFractionDigits: 0 }).format(n / 100)
export const decimal = (lang: Locale, n: number, digits = 1) =>
  n.toLocaleString(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits })
// UTC so the date never shifts a day with the viewer's timezone.
export const weekLabel = (lang: Locale, iso: string) =>
  new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(iso))
