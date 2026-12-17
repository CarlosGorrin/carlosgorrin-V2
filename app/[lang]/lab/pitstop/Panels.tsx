'use client'

import { AnimatePresence, m } from 'motion/react'
import { EASE } from '@/components/ui/motion'
import { useState, type FormEvent, type ReactNode } from 'react'
import { fill } from '@/lib/fill'
import type { formatters, PitstopDict } from './format'
import { CloseIcon, TypeIcon } from './icons'
import { fieldClass, secondaryButton } from './Sheet'
import type { Item, Service, ServiceType, Vehicle } from './store'
import { Odometer, VehicleArt, ZONE, type Focus } from './Vehicle'

type F = ReturnType<typeof formatters>
const SPRING = { type: 'spring', stiffness: 380, damping: 34 } as const
const RING = { ok: 'var(--ps-ok)', soon: 'var(--ps-soon)', overdue: 'var(--ps-late)' }
const TEXT = { ok: 'text-(--ps-ok-text)', soon: 'text-(--ps-soon-text)', overdue: 'text-(--ps-late-text)' }
const TINT = { ok: 'bg-(--ps-ok-tint)', soon: 'bg-(--ps-soon-tint)', overdue: 'bg-(--ps-late-tint)' }

export const eyebrow = 'text-xs font-semibold tracking-[0.14em] text-(--ps-muted) uppercase'

export function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between gap-4 border-b border-(--ps-line) pb-3">
        <h2 className="text-2xl font-semibold tracking-[-0.02em]">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}

export function VehicleHero({
  vehicle,
  items,
  t,
  f,
  focus,
  onFocus,
  onKm
}: {
  vehicle: Vehicle
  items: Item[]
  t: PitstopDict
  f: F
  focus: Focus
  onFocus: (f: Focus) => void
  onKm: (km: number) => void
}) {
  const [editing, setEditing] = useState(false)
  const [km, setKm] = useState('')
  const [error, setError] = useState('')
  const top = items[0]
  const count = (s: Item['state']) => items.filter(i => i.state === s).length
  const close = () => {
    setEditing(false)
    setError('')
    setKm('')
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const n = Number(km)
    if (!km || n < vehicle.km) return setError(fill(t.kmLower, { km: f.km(vehicle.km) }))
    close()
    onKm(n)
  }
  return (
    <section className="grid items-center gap-6 lg:grid-cols-[1fr_1.25fr] lg:gap-10">
      <div className="min-w-0">
        <p className={eyebrow}>
          {t.kinds[vehicle.kind]}
          {vehicle.plate && (
            <span className="ml-3 rounded-md border border-(--ps-line) px-1.5 py-0.5 font-mono tracking-wider">{vehicle.plate}</span>
          )}
        </p>
        <h2 className="mt-3 text-5xl leading-none font-semibold tracking-[-0.035em] sm:text-6xl">{vehicle.name}</h2>

        <p className={`${eyebrow} mt-10`}>{t.odometer}</p>
        <p className="mt-3 flex items-baseline gap-3 font-semibold tabular-nums">
          <span className="text-7xl leading-none tracking-[-0.045em] sm:text-8xl">
            <Odometer value={f.n(vehicle.km)} />
            <span className="sr-only">{f.km(vehicle.km)}</span>
          </span>
          <span aria-hidden className="text-2xl text-(--ps-muted)">
            km
          </span>
        </p>

        <div className="mt-6" aria-live="polite">
          {top && top.state !== 'ok' ? (
            <p className="text-lg leading-snug">
              <span
                aria-hidden
                className={`mr-2.5 inline-block size-2.5 rounded-full align-middle ${top.state === 'overdue' ? 'bg-(--ps-late)' : 'bg-(--ps-soon)'}`}
              />
              <span className="font-semibold">{t.types[top.type]}</span>
              <span className={TEXT[top.state]}> · {f.due(top)}</span>
            </p>
          ) : (
            <p className="text-lg">{t.allGood}</p>
          )}
          {count('overdue') + count('soon') > 0 && (
            <p className="mt-1 text-sm text-(--ps-muted)">{fill(t.summary, { overdue: count('overdue'), soon: count('soon') })}</p>
          )}
        </div>

        <div className="mt-6 h-11">
          <AnimatePresence mode="wait" initial={false}>
            {editing ? (
              <m.form
                key="form"
                onSubmit={submit}
                noValidate
                className="flex max-w-sm gap-2"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.2, ease: EASE }}
              >
                <label htmlFor="odometer" className="sr-only">
                  {t.kmLabel}
                </label>
                <input
                  id="odometer"
                  autoFocus
                  inputMode="numeric"
                  value={km}
                  placeholder={t.kmLabel}
                  onChange={e => {
                    setKm(e.target.value.replace(/\D/g, ''))
                    setError('')
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Escape') close()
                  }}
                  aria-invalid={!!error}
                  aria-describedby={error ? 'odometer-error' : undefined}
                  className={`${fieldClass} min-w-0 flex-1 py-2`}
                />
                <button
                  type="submit"
                  className="rounded-full bg-(--ps-fg) px-4 text-sm font-semibold text-white transition active:scale-[0.97]"
                >
                  {t.updateKm}
                </button>
              </m.form>
            ) : (
              <m.button
                key="btn"
                type="button"
                onClick={() => setEditing(true)}
                className={secondaryButton}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                {t.kmLabel}
              </m.button>
            )}
          </AnimatePresence>
        </div>
        {error && (
          <p id="odometer-error" className="mt-2 text-sm text-(--ps-late-text)">
            {error}
          </p>
        )}
      </div>

      {/* The product shot: the vehicle on a soft stage. */}
      <div className="-order-1 bg-[radial-gradient(closest-side,var(--ps-bg),transparent)] py-4 sm:py-8 lg:order-none">
        <m.div initial={{ opacity: 0, x: 48 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, ease: EASE }}>
          <VehicleArt kind={vehicle.kind} items={items} focus={focus} onFocus={onFocus} t={t} f={f} />
        </m.div>
      </div>
    </section>
  )
}

function Ring({ item }: { item: Item }) {
  const r = 21
  return (
    <span className="relative grid size-12 shrink-0 place-items-center">
      <svg aria-hidden viewBox="0 0 48 48" className="absolute inset-0 -rotate-90">
        <circle cx="24" cy="24" r={r} fill="none" stroke="var(--ps-line)" strokeWidth="3" />
        <m.circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          stroke={RING[item.state]}
          strokeWidth="3"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: Math.min(item.progress, 1) }}
          transition={{ duration: 1.1, ease: EASE }}
        />
      </svg>
      <TypeIcon type={item.type} className="size-5" />
    </span>
  )
}

export function Upcoming({
  items,
  t,
  f,
  focus,
  onFocus,
  onLog
}: {
  items: Item[]
  t: PitstopDict
  f: F
  focus: Focus
  onFocus: (f: Focus) => void
  onLog: (type: ServiceType) => void
}) {
  return (
    <Section title={t.upcomingTitle}>
      <ul className="-mx-3" onMouseLeave={() => onFocus(null)}>
        {items.map(i => (
          <m.li
            key={i.type}
            layout
            transition={SPRING}
            onMouseEnter={() => onFocus({ zone: ZONE[i.type], from: 'list' })}
            // Keyboard only: a click, or focus coming back from a closed dialog, shouldn't leave the row lit.
            onFocus={e => {
              if (e.target.matches(':focus-visible')) onFocus({ zone: ZONE[i.type], from: 'list' })
            }}
            onBlur={() => onFocus(null)}
            className={`group flex items-center gap-4 rounded-2xl px-3 py-3 transition-[background-color,opacity] duration-300 hover:bg-(--ps-bg) ${focus?.from === 'art' && focus.zone !== ZONE[i.type] ? 'opacity-35' : ''}`}
          >
            <Ring item={i} />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-x-2 font-medium">
                {t.types[i.type]}
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${TEXT[i.state]} ${TINT[i.state]}`}>
                  {t.states[i.state]}
                </span>
              </p>
              <p className="truncate text-sm text-(--ps-muted)">
                <span className={i.state === 'ok' ? '' : TEXT[i.state]}>{f.due(i)}</span>
                {' · '}
                {i.last ? fill(t.lastDone, { date: f.date(i.last.date), km: f.km(i.last.km) }) : t.never}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onLog(i.type)}
              aria-label={`${t.logIt}: ${t.types[i.type]}`}
              className="shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold text-(--ps-accent) transition hover:bg-(--ps-accent-tint) active:scale-95 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              {t.logIt}
            </button>
          </m.li>
        ))}
      </ul>
    </Section>
  )
}

export function History({ records, t, f, onRemove }: { records: Service[]; t: PitstopDict; f: F; onRemove: (s: Service) => void }) {
  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date) || b.km - a.km)
  const total = records.reduce((sum, r) => sum + (r.cost ?? 0), 0)
  return (
    <Section title={t.historyTitle} aside={total > 0 && <p className="text-sm text-(--ps-muted) tabular-nums">{f.money(total)}</p>}>
      {sorted.length === 0 ? (
        <p className="py-10 text-center text-sm text-(--ps-muted)">{t.historyEmpty}</p>
      ) : (
        <ol className="relative">
          {/* The timeline's spine, behind the dots. */}
          <span aria-hidden className="absolute top-4 bottom-4 left-[15px] w-px bg-(--ps-line)" />
          <AnimatePresence initial={false}>
            {sorted.map(s => (
              <m.li
                key={s.id}
                layout
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={SPRING}
                className="group relative flex gap-4 py-3"
              >
                <span className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full bg-(--ps-card) shadow-[0_0_0_1px_var(--ps-line)]">
                  <TypeIcon type={s.type} className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-medium">{t.types[s.type]}</p>
                    {s.cost !== null && <p className="text-sm tabular-nums">{f.money(s.cost)}</p>}
                  </div>
                  <p className="text-sm text-(--ps-muted)">{[f.date(s.date), f.km(s.km), s.shop].filter(Boolean).join(' · ')}</p>
                  {s.note && <p className="mt-1 text-sm">{s.note}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(s)}
                  aria-label={`${t.remove}: ${t.types[s.type]}, ${f.date(s.date)}`}
                  className="grid size-7 shrink-0 place-items-center self-center rounded-full text-(--ps-muted) transition hover:bg-(--ps-bg) hover:text-(--ps-late-text) active:scale-90 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                >
                  <CloseIcon className="size-3.5" />
                </button>
              </m.li>
            ))}
          </AnimatePresence>
        </ol>
      )}
    </Section>
  )
}
