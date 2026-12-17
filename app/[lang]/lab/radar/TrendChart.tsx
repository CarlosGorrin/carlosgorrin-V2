'use client'

import { AnimatePresence, m } from 'motion/react'
import { useState, type KeyboardEvent, type PointerEvent } from 'react'
import { EASE, SPRING } from '@/components/ui/motion'
import { BRANDS, WEEKS, type BrandId } from './data'
import type { Locale } from '@/lib/i18n'
import { percent, weekLabel, type RadarDict } from './format'
import { LAST, spreadLabels, visibility, type Filter } from './metrics'

const W = 640,
  H = 260,
  PAD = { l: 36, r: 92, t: 12, b: 28 },
  MAX = 70
const x = (i: number) => PAD.l + (i * (W - PAD.l - PAD.r)) / LAST
const y = (v: number) => PAD.t + (1 - v / MAX) * (H - PAD.t - PAD.b)
const pathOf = (data: number[]) => data.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join('')
const clamp = (i: number) => Math.max(0, Math.min(LAST, i))

export function TrendChart({
  filter,
  highlight,
  t,
  lang
}: {
  filter: Filter
  highlight: BrandId | null
  t: RadarDict['trend']
  lang: Locale
}) {
  const weeks = WEEKS.map(w => weekLabel(lang, w))
  const [week, setWeek] = useState<number | null>(null)
  const lines = BRANDS.map(b => ({ ...b, data: visibility(b.id, filter) }))
  const endY = spreadLabels(
    lines.map(l => ({ id: l.id, y: y(l.data[LAST]) })),
    20
  )
  const dim = (id: BrandId) => highlight !== null && highlight !== id

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * W
    setWeek(clamp(Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * LAST)))
  }
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
    if (e.key === 'Home' || e.key === 'End') setWeek(e.key === 'Home' ? 0 : LAST)
    else if (step) setWeek(w => clamp((w ?? LAST) + step))
    else return
    e.preventDefault()
  }

  // Keep the tooltip inside the chart at both edges instead of centering it on the first and last week.
  const shift = week === 0 ? '0%' : week === LAST ? '-100%' : '-50%'

  return (
    <div className="relative">
      <div
        tabIndex={0}
        onKeyDown={onKey}
        onFocus={() => setWeek(w => w ?? LAST)}
        onBlur={() => setWeek(null)}
        aria-label={t.label}
        aria-describedby="trend-table"
        className="rounded-md"
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full touch-none select-none"
          aria-hidden
          onPointerMove={onMove}
          onPointerLeave={() => setWeek(null)}
        >
          {[0, 20, 40, 60].map(v => (
            <g key={v}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} stroke="var(--color-line)" />
              <text x={PAD.l - 8} y={y(v) + 4} textAnchor="end" className="fill-muted font-mono text-[10px] max-sm:text-[17px]">
                {v}%
              </text>
            </g>
          ))}
          {weeks.map((w, i) => (
            <text
              key={w}
              x={x(i)}
              y={H - 8}
              textAnchor="middle"
              className={`font-mono text-[10px] transition-colors max-sm:text-[17px] ${week === i ? 'fill-fg' : 'fill-muted'}`}
            >
              {w}
            </text>
          ))}

          <AnimatePresence>
            {week !== null && (
              <m.line
                key="crosshair"
                y1={PAD.t}
                y2={H - PAD.b}
                stroke="var(--color-muted)"
                strokeDasharray="3 3"
                initial={{ opacity: 0, x1: x(week), x2: x(week) }}
                animate={{ opacity: 1, x1: x(week), x2: x(week) }}
                exit={{ opacity: 0 }}
                transition={SPRING}
              />
            )}
          </AnimatePresence>

          {[...lines].reverse().map(l => (
            <g key={l.id} className="transition-opacity duration-300" opacity={dim(l.id) ? 0.15 : 1}>
              <m.path
                fill="none"
                stroke={l.color}
                strokeWidth={l.ours ? 2.5 : 1.5}
                strokeLinejoin="round"
                initial={{ pathLength: 0, d: pathOf(l.data) }}
                animate={{ pathLength: 1, d: pathOf(l.data) }}
                transition={{ pathLength: { duration: 1.2, ease: EASE }, d: { duration: 0.5, ease: EASE } }}
              />
              {week !== null && (
                <m.circle
                  r={l.ours ? 4 : 3}
                  fill={l.color}
                  stroke="var(--color-panel)"
                  strokeWidth={2}
                  initial={false}
                  animate={{ cx: x(week), cy: y(l.data[week]) }}
                  transition={SPRING}
                />
              )}
              <m.text
                x={W - PAD.r + 10}
                initial={false}
                animate={{ y: endY[l.id] + 4 }}
                transition={{ duration: 0.5, ease: EASE }}
                className={`text-[11px] max-sm:text-[20px] ${l.ours ? 'fill-accent font-semibold' : 'fill-muted'}`}
              >
                {/* the legend names the lines on small screens, where only the value fits */}
                <tspan className="max-sm:hidden">{l.name} </tspan>
                {percent(lang, l.data[LAST])}
              </m.text>
            </g>
          ))}
        </svg>
      </div>

      <AnimatePresence>
        {week !== null && (
          <m.div
            aria-hidden
            className="pointer-events-none absolute top-0 min-w-36 rounded-md border border-line bg-bg/95 px-3 py-2 text-xs shadow-lg backdrop-blur"
            initial={{ opacity: 0, y: 4, left: `${(x(week) / W) * 100}%`, x: shift }}
            animate={{ opacity: 1, y: 0, left: `${(x(week) / W) * 100}%`, x: shift }}
            exit={{ opacity: 0, y: 4, transition: { duration: 0.12 } }}
            transition={SPRING}
          >
            <p className="mb-1 font-mono text-muted">{weeks[week]}</p>
            {lines.map(l => (
              <p key={l.id} className={`flex justify-between gap-4 transition-opacity ${dim(l.id) ? 'opacity-40' : ''}`}>
                <span className="flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full" style={{ background: l.color }} />
                  <span className={l.ours ? 'text-accent' : ''}>{l.name}</span>
                </span>
                <span className="tabular-nums">{percent(lang, l.data[week])}</span>
              </p>
            ))}
          </m.div>
        )}
      </AnimatePresence>

      <p className="sr-only" aria-live="polite">
        {week !== null && `${weeks[week]}: ${lines.map(l => `${l.name} ${percent(lang, l.data[week])}`).join(', ')}`}
      </p>
      {/* sr-only goes on a wrapper: tables ignore the 1px width and would widen the page on small screens. */}
      <div id="trend-table" className="sr-only">
        <table>
          <caption>{t.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{t.brand}</th>
              {weeks.map(w => (
                <th key={w} scope="col">
                  {w}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lines.map(l => (
              <tr key={l.id}>
                <th scope="row">{l.name}</th>
                {l.data.map((v, i) => (
                  <td key={i}>{percent(lang, v)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
