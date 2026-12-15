'use client'

import { useSyncExternalStore } from 'react'
import { sample, upcoming } from '@/lib/pitstop.mjs'

export type Kind = 'car' | 'moto' | 'truck'
export type ServiceType = 'oil' | 'rotation' | 'alignment' | 'brakes' | 'tires' | 'battery' | 'tune'
export type Vehicle = { id: string; kind: Kind; name: string; plate: string; km: number; since: { date: string; km: number } }
export type Service = { id: string; vehicleId: string; type: ServiceType; date: string; km: number; cost: number | null; shop: string; note: string }
export type Item = ReturnType<typeof upcoming>[number] & { type: ServiceType; state: 'ok' | 'soon' | 'overdue' }
export type Garage = { vehicles: Vehicle[]; records: Service[]; sample: boolean; notified: Record<string, string> }

const KEY = 'pitstop:v1'
const listeners = new Set<() => void>()
let cache: Garage | null = null

// Local calendar date, not UTC: a service logged at 11pm belongs to today.
export const today = () => new Date().toLocaleDateString('en-CA')
export const newId = () => crypto.randomUUID()

function read(): Garage {
  if (cache) return cache
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (saved?.vehicles) cache = saved
  } catch {}
  cache ??= { ...(sample(today()) as Pick<Garage, 'vehicles' | 'records'>), sample: true, notified: {} }
  return cache
}

export function update(fn: (g: Garage) => Garage) {
  cache = fn(read())
  localStorage.setItem(KEY, JSON.stringify(cache))
  listeners.forEach(l => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // Another tab saved: drop the cache so this one shows it too.
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; listener() } }
  addEventListener('storage', onStorage)
  return () => { listeners.delete(listener); removeEventListener('storage', onStorage) }
}

/** null until the browser has read the saved garage, so the first paint is a skeleton, not the sample. */
export const useGarage = () => useSyncExternalStore(subscribe, read, () => null)

export const itemsFor = (v: Vehicle, records: Service[]) => upcoming(v, records, today()) as Item[]
