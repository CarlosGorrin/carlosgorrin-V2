'use client'

import { m } from 'motion/react'
import { EASE } from '@/components/ui/motion'
import { SOURCES } from './data'

export function Sources({ yours }: { yours: string }) {
  const max = SOURCES[0].n
  return (
    <ol className="space-y-1">
      {SOURCES.map((s, i) => (
        <li key={s.domain} className="-mx-2 space-y-1.5 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-line/40">
          <div className="flex justify-between gap-2">
            <span className={s.ours ? 'text-accent' : ''}>
              {s.domain}
              {s.ours && <span className="ml-2 font-mono text-[10px] text-muted">{yours}</span>}
            </span>
            <span className="text-muted tabular-nums">{s.n}</span>
          </div>
          <div className="h-1 rounded-full bg-line">
            <m.div
              className={`h-full origin-left rounded-full ${s.ours ? 'bg-accent' : 'bg-muted'}`}
              style={{ width: `${(s.n / max) * 100}%` }}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: EASE, delay: i * 0.05 }}
            />
          </div>
        </li>
      ))}
    </ol>
  )
}
