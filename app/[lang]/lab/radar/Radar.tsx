'use client'

import { LazyMotion, MotionConfig, domMax } from 'motion/react'
import { useState } from 'react'
import { Panel } from '@/components/ui/Panel'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { Skeleton } from '@/components/ui/Skeleton'
import { AgentPanel } from './AgentPanel'
import { Kpis } from './Kpis'
import { Prompts } from './Prompts'
import { BrandLegend, ShareBars } from './ShareBars'
import { Sources } from './Sources'
import { TrendChart } from './TrendChart'
import type { Locale } from '@/lib/i18n'
import { MODELS, PROMPTS, WEEKS, type BrandId } from './data'
import { weekLabel, type RadarDict } from './format'
import { LAST, type Filter } from './metrics'
import { useRadarData } from './useRadarData'

export default function Radar({ t, lang }: { t: RadarDict; lang: Locale }) {
  const filters: { id: Filter; name: string }[] = [{ id: 'all', name: t.all }, ...MODELS]
  const lastWeek = weekLabel(lang, WEEKS[LAST])
  const { loading, refresh } = useRadarData()
  const [filter, setFilter] = useState<Filter>('all')
  const [promptId, setPromptId] = useState(PROMPTS[0].id)
  const [pinned, setPinned] = useState<BrandId | null>(null)
  const [preview, setPreview] = useState<BrandId | null>(null)
  const highlight = preview ?? pinned
  const prompt = PROMPTS.find(p => p.id === promptId)!

  return (
    // reducedMotion="user": Motion drops transforms and keeps opacity fades when the OS asks for less motion.
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domMax} strict>
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmentedControl label={t.filterLabel} options={filters} value={filter} onChange={setFilter} />
            <div className="flex items-center gap-3 text-xs text-muted">
              <span aria-live="polite">{loading ? t.updating : t.lastRun.replace('{date}', lastWeek)}</span>
              <button
                type="button"
                onClick={refresh}
                disabled={loading}
                aria-label={t.refresh}
                className="grid size-8 place-items-center rounded-md border border-line transition-[color,border-color,scale] duration-150 hover:border-accent hover:text-accent active:scale-95 disabled:opacity-50"
              >
                <svg
                  aria-hidden
                  viewBox="0 0 16 16"
                  className={`size-3.5 ${loading ? 'motion-safe:animate-spin' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                >
                  <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v3h-3" />
                </svg>
              </button>
            </div>
          </div>

          <Kpis filter={filter} loading={loading} t={t} lang={lang} />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_20rem]">
            <Panel
              id="trend"
              title={t.trend.title}
              action={<BrandLegend label={t.trend.legend} you={t.trend.you} pinned={pinned} onPin={setPinned} onPreview={setPreview} />}
            >
              {loading ? (
                <Skeleton className="aspect-[640/260] w-full rounded-md" />
              ) : (
                <TrendChart filter={filter} highlight={highlight} t={t.trend} lang={lang} />
              )}
            </Panel>
            <Panel id="sources" title={t.sources.title}>
              {loading ? <ListSkeleton rows={6} /> : <Sources yours={t.sources.yours} />}
            </Panel>
          </div>

          <Panel id="share" title={t.shareTitle.replace('{date}', lastWeek)} className="reveal">
            {loading ? <ListSkeleton rows={3} tall /> : <ShareBars filter={filter} highlight={highlight} lang={lang} />}
          </Panel>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_24rem]">
            <Panel id="prompts" title={t.prompts.title} className="reveal">
              {loading ? <ListSkeleton rows={5} /> : <Prompts selected={promptId} onSelect={setPromptId} t={t} />}
            </Panel>
            <AgentPanel key={prompt.id} prompt={prompt} text={t.questions[prompt.id]} t={t.agent} missing={t.prompts.missing} />
          </div>

          <Panel id="recs" title={t.recsTitle} className="reveal">
            <ul className="grid gap-6 md:grid-cols-3">
              {t.recs.map(r => (
                <li key={r.title} className="space-y-2 border-t border-line pt-4">
                  <p className="font-mono text-xs text-accent">{r.impact}</p>
                  <p className="font-semibold">{r.title}</p>
                  <p className="text-sm text-muted">{r.body}</p>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </LazyMotion>
    </MotionConfig>
  )
}

const WIDTHS = ['w-full', 'w-5/6', 'w-11/12', 'w-3/4', 'w-4/5', 'w-2/3']

function ListSkeleton({ rows, tall = false }: { rows: number; tall?: boolean }) {
  return (
    <div aria-busy className="space-y-4">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className={tall ? 'h-7 w-full' : `h-4 ${WIDTHS[i % WIDTHS.length]}`} />
      ))}
    </div>
  )
}
