import type { Dict, Locale } from '@/lib/content'
import { fill } from '@/lib/fill'
import type { Item } from './store'

export type PitstopDict = Dict['pitstop']

export function formatters(lang: Locale, t: PitstopDict) {
  const num = new Intl.NumberFormat(lang)
  const date = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
  const km = (n: number) => `${num.format(Math.round(n))} km`
  // Under ~6 weeks a count of days reads better than "1 month".
  const span = (d: number) => {
    const [n, unit] = d < 45 ? [d, 'day'] : [Math.round(d / 30.44), 'month']
    return new Intl.NumberFormat(lang, { style: 'unit', unit, unitDisplay: 'long' }).format(n)
  }
  return {
    km,
    n: (n: number) => num.format(Math.round(n)),
    money: (n: number) => `$${num.format(n)}`,
    date: (iso: string) => date.format(new Date(`${iso}T00:00:00Z`)),
    /** "In 1,200 km", "3 months late": whichever limit decides the item. */
    due(i: Item) {
      const byKm = i.kmLeft !== null && (i.daysLeft === null || (i.state === 'overdue' ? i.kmLeft < 0 : i.by === 'km'))
      const left = byKm ? i.kmLeft! : i.daysLeft!
      const text = byKm ? km(Math.abs(left)) : span(Math.abs(left))
      return fill(left < 0 ? t.overBy : t.dueIn, { x: text })
    }
  }
}
