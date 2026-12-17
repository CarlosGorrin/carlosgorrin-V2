'use client'

import { AnimatePresence, m } from 'motion/react'
import { EASE } from '@/components/ui/motion'
import { useEffect } from 'react'
import type { formatters, PitstopDict } from './format'
import type { Item, Kind, ServiceType } from './store'

// Every service type lives somewhere on the vehicle; hovering one lights the other.
export type Zone = 'engine' | 'wheels' | 'brakes' | 'battery'
/** Where the hover came from: the list lights one row, the drawing lights every row of its zone. */
export type Focus = { zone: Zone; from: 'list' | 'art' } | null
export const ZONE: Record<ServiceType, Zone> = {
  oil: 'engine',
  tune: 'engine',
  tires: 'wheels',
  rotation: 'wheels',
  alignment: 'wheels',
  brakes: 'brakes',
  battery: 'battery'
}
const COLOR = { ok: 'var(--ps-ok)', soon: 'var(--ps-soon)', overdue: 'var(--ps-late)' }
const RANK = { ok: 0, soon: 1, overdue: 2 }

type Art = {
  body: string // outline, closed where it should hide what's behind it
  detail: string // windows, seams: drawn lighter
  wheels: [number, number][]
  r: number
  engine: string
  battery: [number, number]
  spots: Record<Zone, [number, number]>
  labels: Record<Zone, [number, number, 'up' | 'down']> // where each callout sits, and which side of its point
}

// Side views on a 400 × 170 grid (the car faces left, moto and truck face right); VIEW adds room above and below for the callouts.
const ART: Record<Kind, Art> = {
  car: {
    body: 'M28 128H62A33 33 0 0 1 128 128H272A33 33 0 0 1 338 128H378V106Q378 92 362 89L318 82L282 52Q270 42 255 42H175Q160 42 150 50L110 80L44 86Q28 88 28 104Z',
    detail: 'M122 80L155 55H207V80ZM217 55H252Q262 55 269 61L290 80H217ZM212 84V124M234 92H248M28 108H40M366 100H378',
    wheels: [
      [95, 128],
      [305, 128]
    ],
    r: 25,
    // The long hood is on the left: that's the front.
    engine: 'M28 104Q28 88 44 86L104 81V114H28Z',
    battery: [74, 90],
    spots: { engine: [48, 104], battery: [83, 96], wheels: [305, 128], brakes: [95, 128] },
    labels: { engine: [36, 64, 'up'], battery: [92, 54, 'up'], wheels: [305, 170, 'down'], brakes: [95, 170, 'down'] }
  },
  moto: {
    body: 'M196 82Q200 62 230 60L262 66L258 84Q232 90 200 88ZM120 78Q124 70 140 70H198L196 84H128Q120 84 120 78ZM170 98H226Q232 98 232 104V126Q232 132 226 132H176Q170 132 170 126ZM92 128L178 116M262 62L196 84M262 62L236 104M308 128L264 56M277 72A7 7 0 1 0 291 72A7 7 0 1 0 277 72Z',
    detail: 'M256 52L276 48M150 84L132 118M200 132H140Q126 132 120 122M282 104Q300 92 326 102M64 106Q84 94 112 100M120 78L104 74',
    wheels: [
      [92, 128],
      [308, 128]
    ],
    r: 28,
    engine: 'M166 94H236V136H166Z',
    battery: [142, 86],
    spots: { engine: [201, 115], battery: [151, 92], wheels: [92, 128], brakes: [308, 128] },
    labels: { engine: [200, 170, 'down'], battery: [140, 50, 'up'], wheels: [92, 170, 'down'], brakes: [308, 170, 'down'] }
  },
  truck: {
    body: 'M20 36H232V122H20ZM240 122V60Q240 52 248 52H298L332 84H366Q378 84 378 96V122Z',
    detail: 'M252 62H294L318 84H252ZM20 122H378M366 100H378M286 92V118M120 36V122',
    wheels: [
      [86, 134],
      [150, 134],
      [318, 134]
    ],
    r: 22,
    engine: 'M332 86H366Q376 86 376 96V120H332Z',
    battery: [272, 98],
    spots: { engine: [354, 104], battery: [281, 104], wheels: [118, 134], brakes: [318, 134] },
    labels: { engine: [364, 46, 'up'], battery: [281, 40, 'up'], wheels: [118, 172, 'down'], brakes: [318, 172, 'down'] }
  }
}

const VIEW = { x: 8, y: 18, w: 384, h: 172 }
const pct = (x: number, y: number) => ({ left: `${((x - VIEW.x) / VIEW.w) * 100}%`, top: `${((y - VIEW.y) / VIEW.h) * 100}%` })

export function VehicleArt({
  kind,
  items,
  focus,
  onFocus,
  t,
  f
}: {
  kind: Kind
  items: Item[]
  focus: Focus
  onFocus: (f: Focus) => void
  t: PitstopDict
  f: ReturnType<typeof formatters>
}) {
  const a = ART[kind]
  const inZone = (z: Zone) => items.filter(i => ZONE[i.type] === z).sort((x, y) => RANK[y.state] - RANK[x.state])
  const worst = (z: Zone) => inZone(z)[0]
  const stateOf = (z: Zone) => worst(z)?.state ?? 'ok'
  const tone = (z: Zone) => COLOR[stateOf(z)]
  const lit = (z: Zone) => focus?.zone === z
  const fade = (z: Zone) => ({ animate: { opacity: lit(z) ? 1 : 0 }, transition: { duration: 0.3, ease: EASE } })
  const zones = (Object.keys(a.spots) as Zone[]).filter(z => worst(z))
  const open = focus?.from === 'art' ? focus.zone : null
  // Mouse hovers; touch taps, and a tap anywhere else closes it.
  const hover = (z: Zone) => ({
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse') onFocus({ zone: z, from: 'art' })
    },
    onPointerLeave: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse') onFocus(null)
    },
    onClick: () => onFocus({ zone: z, from: 'art' })
  })
  useEffect(() => {
    if (!open) return
    const away = (e: PointerEvent) => {
      if (!(e.target as Element).closest('[data-zone]')) onFocus(null)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open, onFocus])

  return (
    <div className="relative">
      <svg viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`} aria-hidden className="block w-full overflow-visible">
        {/* Ground shadow, so it stands somewhere. */}
        <ellipse cx="200" cy={a.wheels[0][1] + a.r + 4} rx="180" ry="5" fill="var(--ps-fg)" opacity="0.06" />

        <g fill="none" stroke="var(--ps-fg)" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
          <path d={a.body} fill="var(--ps-card)" fillOpacity="0.6" />
          <path d={a.detail} strokeOpacity="0.4" />
        </g>
        <m.path d={a.engine} fill={tone('engine')} fillOpacity="0.18" stroke={tone('engine')} strokeWidth="1.5" {...fade('engine')} />
        <g>
          <rect
            x={a.battery[0]}
            y={a.battery[1]}
            width="18"
            height="11"
            rx="2"
            fill="none"
            stroke="var(--ps-fg)"
            strokeOpacity="0.4"
            strokeWidth="1.25"
          />
          <m.rect x={a.battery[0]} y={a.battery[1]} width="18" height="11" rx="2" fill={tone('battery')} {...fade('battery')} />
        </g>

        {a.wheels.map(([x, y]) => (
          <g key={x}>
            <circle cx={x} cy={y} r={a.r} fill="var(--ps-card)" stroke="var(--ps-fg)" strokeWidth="1.5" />
            <circle cx={x} cy={y} r={a.r - 6} fill="none" stroke="var(--ps-fg)" strokeOpacity="0.15" strokeWidth="6" />
            <m.circle cx={x} cy={y} r={a.r} fill="none" stroke={tone('wheels')} strokeWidth="5" {...fade('wheels')} />
            <circle cx={x} cy={y} r={a.r * 0.42} fill="var(--ps-card)" stroke="var(--ps-fg)" strokeOpacity="0.5" strokeWidth="1.25" />
            <m.circle cx={x} cy={y} r={a.r * 0.42} fill={tone('brakes')} {...fade('brakes')} />
            <circle cx={x} cy={y} r="2.5" fill="var(--ps-fg)" />
          </g>
        ))}

        {zones.map(z => {
          const [x, y] = a.spots[z]
          const state = stateOf(z)
          return (
            <g key={z} data-zone={z} {...hover(z)} className="cursor-pointer">
              <circle cx={x} cy={y} r="16" fill="transparent" />
              {state === 'overdue' && (
                <m.circle
                  cx={x}
                  cy={y}
                  r="6"
                  fill="none"
                  stroke={COLOR[state]}
                  strokeWidth="1.5"
                  animate={{ r: [6, 15], opacity: [0.7, 0] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                />
              )}
              <m.circle
                cx={x}
                cy={y}
                fill={COLOR[state]}
                stroke="var(--ps-card)"
                strokeWidth="2.5"
                initial={{ r: 0 }}
                animate={{ r: lit(z) ? 8 : 6 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              />
            </g>
          )
        })}
      </svg>

      {/* Hidden until reached with the keyboard: the mouse and touch way in is the dot itself. */}
      {zones.map(z => {
        const [lx, ly, side] = a.labels[z]
        const state = stateOf(z)
        return (
          <button
            key={z}
            type="button"
            data-zone={z}
            onFocus={() => onFocus({ zone: z, from: 'art' })}
            onBlur={() => onFocus(null)}
            aria-expanded={open === z}
            aria-label={`${t.zones[z]}: ${t.states[state]}`}
            style={{ ...pct(lx, ly), translate: side === 'up' ? '-50% -100%' : '-50% 0' }}
            className="pointer-events-none absolute flex items-center gap-1.5 rounded-full bg-(--ps-fg) px-2 py-1 text-xs font-semibold whitespace-nowrap text-white opacity-0 focus-visible:opacity-100"
          >
            <span aria-hidden className="size-2 rounded-full" style={{ background: COLOR[state] }} />
            {t.zones[z]}
          </button>
        )
      })}

      {/* Detail card for the zone you're on: everything in it, most urgent first. */}
      <AnimatePresence>
        {open &&
          (() => {
            const [x, y] = a.spots[open]
            const edge = x > 300 ? '-88%' : x < 110 ? '-12%' : '-50%'
            return (
              <m.div
                key={open}
                role="status"
                style={{ ...pct(x, y), translate: `${edge} calc(-100% - 18px)` }}
                initial={{ opacity: 0, y: 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                className="pointer-events-none absolute z-10 w-60 rounded-2xl bg-[rgb(255_255_255/0.7)] p-3 text-(--ps-fg) shadow-[0_16px_40px_-12px_rgb(0_0_0/0.22),0_0_0_1px_rgb(0_0_0/0.06)] backdrop-blur-xl backdrop-saturate-150"
              >
                <p className="mb-1.5 text-xs font-semibold tracking-[0.14em] text-(--ps-muted) uppercase">{t.zones[open]}</p>
                <ul className="space-y-1.5">
                  {inZone(open).map(i => (
                    <li key={i.type} className="flex items-start gap-2 text-sm leading-snug">
                      <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: COLOR[i.state] }} />
                      <span>
                        <span className="font-medium">{t.types[i.type]}</span>
                        <span className="text-(--ps-muted)"> · {f.due(i)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </m.div>
            )
          })()}
      </AnimatePresence>
    </div>
  )
}

/** Each digit is a 0–9 strip that rolls into place, like a mechanical counter. */
export function Odometer({ value }: { value: string }) {
  const digits = value.replace(/\D/g, '').length
  let left = digits
  return (
    <span className="inline-flex" aria-hidden>
      {value.split('').map((c, i) => {
        // Keyed by place from the right, so 9,999 → 10,000 rolls the digits that changed instead of re-mounting all of them.
        if (!/\d/.test(c)) return <span key={`s${value.length - i}`}>{c}</span>
        const place = left--
        return (
          <span key={`d${place}`} className="relative inline-block h-[1em] overflow-hidden">
            <m.span
              className="flex flex-col"
              initial={{ y: '0em' }}
              animate={{ y: `${-Number(c)}em` }}
              transition={{ type: 'spring', stiffness: 70, damping: 16, mass: 1, delay: (digits - place) * 0.05 }}
            >
              {'0123456789'.split('').map(n => (
                <span key={n} className="h-[1em] leading-none">
                  {n}
                </span>
              ))}
            </m.span>
          </span>
        )
      })}
    </span>
  )
}
