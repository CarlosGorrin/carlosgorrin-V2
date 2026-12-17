'use client'

import { AnimatePresence, LazyMotion, MotionConfig, domMax, m } from 'motion/react'
import { EASE, SPRING } from '@/components/ui/motion'
import { useEffect, useMemo, useState } from 'react'
import { Skeleton } from '@/components/ui/Skeleton'
import type { Locale } from '@/lib/i18n'
import { sample } from '@/lib/pitstop.mjs'
import { formatters, type PitstopDict } from './format'
import { LogForm, VehicleForm } from './Forms'
import { KindIcon, PlusIcon } from './icons'
import { History, Upcoming, VehicleHero } from './Panels'
import { Reminders } from './Reminders'
import './pitstop.css'
import { Sheet, primaryButton, secondaryButton } from './Sheet'
import type { Focus } from './Vehicle'
import { itemsFor, today, update, useGarage, type Garage, type Service, type ServiceType } from './store'

type Toast = { text: string; undo?: () => void }

export default function Pitstop({ t, lang }: { t: PitstopDict; lang: Locale }) {
  const garage = useGarage()
  const f = useMemo(() => formatters(lang, t), [lang, t])
  const [picked, setPicked] = useState<string | null>(null)
  const [logging, setLogging] = useState<ServiceType | null>(null)
  const [adding, setAdding] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)
  const [focus, setFocus] = useState<Focus>(null)

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(id)
  }, [toast])

  const vehicle = garage?.vehicles.find(v => v.id === picked) ?? garage?.vehicles[0]
  const items = vehicle && garage ? itemsFor(vehicle, garage.records) : []
  // Anything you change makes the garage yours: the sample banner goes away.
  const save = (fn: (g: Garage) => Garage) => update(g => ({ ...fn(g), sample: false }))

  const logService = (s: Service) => {
    save(g => ({
      ...g,
      records: [...g.records, s],
      vehicles: g.vehicles.map(v => (v.id === s.vehicleId && s.km > v.km ? { ...v, km: s.km } : v))
    }))
    setLogging(null)
    setToast({ text: t.log.saved })
  }
  const remove = (s: Service) => {
    save(g => ({ ...g, records: g.records.filter(r => r.id !== s.id) }))
    setToast({
      text: t.removed,
      undo: () => {
        save(g => ({ ...g, records: [...g.records, s] }))
        setToast(null)
      }
    })
  }

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domMax} strict>
        <div className="pitstop rounded-[2rem] bg-(--ps-card) p-4 text-(--ps-fg) shadow-[0_40px_120px_-40px_rgb(0_0_0/0.5)] sm:p-8 lg:p-12">
          {!garage || !vehicle ? (
            garage ? (
              <Empty
                t={t}
                onAdd={() => setAdding(true)}
                onSample={() =>
                  update(() => ({ ...(sample(today()) as Pick<Garage, 'vehicles' | 'records'>), sample: true, notified: {} }))
                }
              />
            ) : (
              <Loading />
            )
          ) : (
            <div className="space-y-8">
              {garage.sample && (
                <m.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-full bg-(--ps-bg) py-2 pr-2 pl-5 text-sm"
                >
                  <span>{t.sampleNote}</span>
                  <button
                    type="button"
                    onClick={() => {
                      update(() => ({ vehicles: [], records: [], sample: false, notified: {} }))
                      setAdding(true)
                    }}
                    className="rounded-full bg-(--ps-card) px-4 py-1.5 font-semibold text-(--ps-accent) shadow-sm transition hover:shadow active:scale-[0.97]"
                  >
                    {t.startFresh}
                  </button>
                </m.div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div role="tablist" aria-label={t.garage} className="flex flex-wrap gap-2">
                  {garage.vehicles.map(v => (
                    <button
                      key={v.id}
                      type="button"
                      role="tab"
                      aria-selected={v.id === vehicle.id}
                      onClick={() => {
                        setPicked(v.id)
                        setFocus(null)
                      }}
                      className="relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition active:scale-[0.97] aria-selected:text-white"
                    >
                      {v.id === vehicle.id && (
                        <m.span
                          layoutId="vehicle-tab"
                          aria-hidden
                          className="absolute inset-0 rounded-full bg-(--ps-fg)"
                          transition={SPRING}
                        />
                      )}
                      <KindIcon kind={v.kind} className="relative size-4" />
                      <span className="relative">{v.name}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setAdding(true)}
                    aria-label={t.addVehicle}
                    title={t.addVehicle}
                    className="grid size-9 place-items-center rounded-full text-(--ps-muted) shadow-[0_0_0_1px_var(--ps-line)] transition hover:text-(--ps-fg) active:scale-95"
                  >
                    <PlusIcon className="size-4" />
                  </button>
                </div>
                <div className="flex gap-2">
                  <Reminders garage={garage} t={t} />
                  <button type="button" onClick={() => setLogging(items[0]?.type ?? 'oil')} className={primaryButton}>
                    <PlusIcon className="size-4" />
                    {t.log.title}
                  </button>
                </div>
              </div>

              <AnimatePresence mode="popLayout" initial={false}>
                <m.div
                  key={vehicle.id}
                  role="tabpanel"
                  aria-label={vehicle.name}
                  initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="space-y-14 pt-4"
                >
                  <VehicleHero
                    vehicle={vehicle}
                    items={items}
                    t={t}
                    f={f}
                    focus={focus}
                    onFocus={setFocus}
                    onKm={km => save(g => ({ ...g, vehicles: g.vehicles.map(v => (v.id === vehicle.id ? { ...v, km } : v)) }))}
                  />
                  <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
                    <Upcoming items={items} t={t} f={f} focus={focus} onFocus={setFocus} onLog={setLogging} />
                    <History records={garage.records.filter(r => r.vehicleId === vehicle.id)} t={t} f={f} onRemove={remove} />
                  </div>
                </m.div>
              </AnimatePresence>
            </div>
          )}

          <Sheet open={logging !== null} onClose={() => setLogging(null)} title={t.log.title} closeLabel={t.close}>
            {vehicle && logging && (
              <LogForm
                key={`${vehicle.id}-${logging}`}
                vehicle={vehicle}
                preset={logging}
                t={t}
                onSave={logService}
                onCancel={() => setLogging(null)}
              />
            )}
          </Sheet>
          <Sheet open={adding} onClose={() => setAdding(false)} title={t.vehicle.title} closeLabel={t.close}>
            {adding && (
              <VehicleForm
                t={t}
                onCancel={() => setAdding(false)}
                onSave={v => {
                  save(g => ({ ...g, vehicles: [...g.vehicles, v] }))
                  setPicked(v.id)
                  setAdding(false)
                  setToast({ text: t.vehicle.added })
                }}
              />
            )}
          </Sheet>

          <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4">
            <AnimatePresence>
              {toast && (
                <m.div
                  key={toast.text + Boolean(toast.undo)}
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="pitstop pointer-events-auto flex items-center gap-4 rounded-full bg-(--ps-fg) py-2.5 pr-2.5 pl-5 text-sm text-white shadow-lg"
                >
                  {toast.text}
                  {toast.undo && (
                    <button
                      type="button"
                      onClick={toast.undo}
                      className="rounded-full bg-white/15 px-3 py-1 font-semibold transition hover:bg-white/25"
                    >
                      {t.undo}
                    </button>
                  )}
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </LazyMotion>
    </MotionConfig>
  )
}

function Empty({ t, onAdd, onSample }: { t: PitstopDict; onAdd: () => void; onSample: () => void }) {
  return (
    <div className="grid place-items-center gap-5 py-16 text-center">
      <span className="grid size-16 place-items-center rounded-3xl bg-(--ps-bg)">
        <KindIcon kind="car" className="size-8" />
      </span>
      <p className="max-w-sm text-(--ps-muted)">{t.historyEmpty}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={onAdd} className={primaryButton}>
          <PlusIcon className="size-4" />
          {t.addVehicle}
        </button>
        <button type="button" onClick={onSample} className={secondaryButton}>
          {t.loadSample}
        </button>
      </div>
    </div>
  )
}

function Loading() {
  return (
    <div className="space-y-14" aria-busy>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1.25fr]">
        <Skeleton className="h-80 rounded-[1.5rem] opacity-30" />
        <Skeleton className="h-80 rounded-[1.5rem] opacity-30" />
      </div>
      <Skeleton className="h-96 rounded-[1.5rem] opacity-30" />
    </div>
  )
}
