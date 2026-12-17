'use client'

import { m } from 'motion/react'
import { EASE } from '@/components/ui/motion'
import { BRANDS, MODELS, VISIBILITY, type BrandId } from './data'
import type { Locale } from '@/lib/i18n'
import { percent } from './format'
import { LAST, sum, type Filter } from './metrics'

export function ShareBars({ filter, highlight, lang }: { filter: Filter; highlight: BrandId | null; lang: Locale }) {
  return (
    <div className="space-y-4">
      {MODELS.map((model, row) => {
        const vals = BRANDS.map(b => VISIBILITY[b.id][model.id][LAST])
        const pct = (i: number) => percent(lang, (vals[i] / sum(vals)) * 100)
        const off = filter !== 'all' && filter !== model.id
        return (
          <div
            key={model.id}
            className={`grid grid-cols-[5.5rem_1fr] items-center gap-3 transition-opacity duration-300 sm:grid-cols-[6rem_1fr] ${off ? 'opacity-35' : ''}`}
          >
            <span className="text-sm">{model.name}</span>
            <div
              role="img"
              aria-label={`${model.name}: ${BRANDS.map((b, i) => `${b.name} ${pct(i)}`).join(', ')}`}
              className="flex h-7 overflow-hidden rounded-md"
            >
              {BRANDS.map((b, i) => (
                <m.div
                  key={b.id}
                  className="flex min-w-0 shrink-0 items-center border-r-2 border-panel px-2 font-mono text-xs text-bg transition-opacity duration-300 last:border-r-0"
                  style={{ background: b.color, opacity: highlight && highlight !== b.id ? 0.25 : 1 }}
                  initial={{ width: '0%' }}
                  whileInView={{ width: `${(vals[i] / sum(vals)) * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, ease: EASE, delay: row * 0.08 }}
                >
                  {(b.ours || highlight === b.id) && <span className="truncate">{pct(i)}</span>}
                </m.div>
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// Doubles as the chart legend and the control that spotlights one brand across every chart.
export function BrandLegend({
  pinned,
  onPin,
  onPreview,
  label,
  you
}: {
  label: string
  you: string
  pinned: BrandId | null
  onPin: (id: BrandId | null) => void
  onPreview: (id: BrandId | null) => void
}) {
  return (
    <ul className="flex flex-wrap gap-1" aria-label={label}>
      {BRANDS.map(b => (
        <li key={b.id}>
          <button
            type="button"
            aria-pressed={pinned === b.id}
            onClick={() => onPin(pinned === b.id ? null : b.id)}
            onPointerEnter={() => onPreview(b.id)}
            onPointerLeave={() => onPreview(null)}
            onFocus={() => onPreview(b.id)}
            onBlur={() => onPreview(null)}
            className="flex items-center gap-2 rounded-md border border-transparent px-2 py-1 text-xs text-muted transition-colors hover:border-line hover:text-fg aria-pressed:border-line aria-pressed:bg-line/60 aria-pressed:text-fg"
          >
            <span aria-hidden className="size-2.5 rounded-sm" style={{ background: b.color }} />
            {b.name}
            {b.ours && ` (${you})`}
          </button>
        </li>
      ))}
    </ul>
  )
}
