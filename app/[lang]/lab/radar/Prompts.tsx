'use client'

import { m } from 'motion/react'
import { SPRING } from '@/components/ui/motion'
import { MODELS, PROMPTS, type PromptId } from './data'
import type { RadarDict } from './format'

export function Rank({ n, missing }: { n: number | null; missing: string }) {
  return n ? (
    <span className={`tabular-nums ${n === 1 ? 'text-accent' : ''}`}>#{n}</span>
  ) : (
    <span className="text-muted">
      <span aria-hidden>—</span>
      <span className="sr-only">{missing}</span>
    </span>
  )
}

const cols = 'sm:grid-cols-[1fr_repeat(3,5rem)]'

export function Prompts({ selected, onSelect, t }: { selected: PromptId; onSelect: (id: PromptId) => void; t: RadarDict }) {
  return (
    <div>
      <div aria-hidden className={`hidden gap-3 px-3 pb-2 text-sm text-muted sm:grid ${cols}`}>
        <span>{t.prompts.column}</span>
        {MODELS.map(m => (
          <span key={m.id} className="text-right">
            {m.name}
          </span>
        ))}
      </div>
      <ul className="space-y-1">
        {PROMPTS.map(p => {
          const on = p.id === selected
          return (
            <li key={p.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onSelect(p.id)}
                className={`group relative grid w-full gap-2 rounded-md px-3 py-3 text-left text-sm transition-colors sm:items-center sm:gap-3 ${cols}`}
              >
                {on && (
                  <m.span layoutId="prompt-selected" aria-hidden className="absolute inset-0 rounded-md bg-line/60" transition={SPRING} />
                )}
                <span aria-hidden className="absolute inset-0 rounded-md transition-colors group-hover:bg-line/30" />
                <span className={`relative transition-colors ${on ? 'text-accent' : 'group-hover:text-fg'}`}>{t.questions[p.id].q}</span>
                <span className="relative flex flex-wrap gap-x-4 gap-y-1 sm:contents">
                  {MODELS.map(m => (
                    <span key={m.id} className="relative flex items-baseline gap-1.5 sm:block sm:text-right">
                      <span className="text-xs text-muted sm:sr-only">{m.name}</span>
                      <Rank n={p.rank[m.id]} missing={t.prompts.missing} />
                    </span>
                  ))}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
