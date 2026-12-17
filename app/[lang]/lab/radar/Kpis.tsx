'use client'

import { m } from 'motion/react'
import { AnimatedNumber } from '@/components/ui/AnimatedNumber'
import { Delta } from '@/components/ui/Delta'
import { labelClass } from '@/components/ui/Panel'
import { Skeleton } from '@/components/ui/Skeleton'
import { Sparkline } from '@/components/ui/Sparkline'
import { EASE } from '@/components/ui/motion'
import type { Locale } from '@/lib/i18n'
import { decimal, percent, type RadarDict } from './format'
import { LAST, citations, position, share, visibility, type Filter } from './metrics'

const card = 'space-y-3 rounded-panel border border-line bg-panel p-5'

export function Kpis({ filter, loading, t, lang }: { filter: Filter; loading: boolean; t: RadarDict; lang: Locale }) {
  if (loading) {
    return (
      <ul aria-busy className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <li key={i} className={card}>
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3 w-full" />
          </li>
        ))}
      </ul>
    )
  }

  const vis = visibility('inkline', filter)
  const sov = share(filter)
  const pos = position(filter)
  const cites = citations(filter)
  const kpis: { name: string; hint: string; data: number[]; spark?: number[]; format: (n: number) => string; delta: React.ReactNode }[] = [
    {
      ...t.kpis.visibility,
      data: vis,
      format: (n: number) => percent(lang, n),
      delta: <Delta locale={lang} value={vis[LAST] - vis[LAST - 1]} unit={t.pts} />
    },
    {
      ...t.kpis.share,
      data: sov,
      format: (n: number) => percent(lang, n),
      delta: <Delta locale={lang} value={sov[LAST] - sov[LAST - 1]} unit={t.pts} />
    },
    {
      ...t.kpis.position,
      data: pos,
      spark: pos.map(p => -p),
      format: (n: number) => `#${decimal(lang, n)}`,
      delta: <Delta locale={lang} value={pos[LAST] - pos[LAST - 1]} digits={1} lowerIsBetter />
    },
    {
      ...t.kpis.citations,
      data: cites,
      format: (n: number) => String(Math.round(n)),
      delta: <Delta locale={lang} value={cites[LAST] - cites[LAST - 1]} />
    }
  ]

  return (
    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {kpis.map((k, i) => (
        <m.li
          key={k.name}
          className={`${card} transition-colors duration-200 hover:border-muted/50`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: EASE, delay: i * 0.05 }}
        >
          <p className={labelClass}>{k.name}</p>
          <div className="flex items-end justify-between gap-3">
            <p className="text-2xl font-semibold sm:text-3xl">
              <AnimatedNumber value={k.data[LAST]} format={k.format} />
            </p>
            <Sparkline key={filter} data={k.spark ?? k.data} className="hidden h-8 w-20 sm:block" />
          </div>
          <p className="text-xs text-muted">
            {k.delta} {t.vsPrev}
            <span className="hidden sm:inline"> · {k.hint}</span>
          </p>
        </m.li>
      ))}
    </ul>
  )
}
