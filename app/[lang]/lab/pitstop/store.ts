'use client'

import { useSyncExternalStore } from 'react'
import { localStore } from '@/lib/localStore.mjs'
import { sample, upcoming } from '@/lib/pitstop.mjs'

export type Kind = 'car' | 'moto' | 'truck'
export type ServiceType = 'oil' | 'rotation' | 'alignment' | 'brakes' | 'tires' | 'battery' | 'tune'
export type Vehicle = { id: string; kind: Kind; name: string; plate: string; km: number; since: { date: string; km: number } }
export type Service = {
  id: string
  vehicleId: string
  type: ServiceType
  date: string
  km: number
  cost: number | null
  shop: string
  note: string
}
export type Item = ReturnType<typeof upcoming>[number] & { type: ServiceType; state: 'ok' | 'soon' | 'overdue' }
export type Garage = { vehicles: Vehicle[]; records: Service[]; sample: boolean; notified: Record<string, string> }

// Local calendar date, not UTC: a service logged at 11pm belongs to today.
export const today = () => new Date().toLocaleDateString('en-CA')
export const newId = () => crypto.randomUUID()

// Nothing saved yet: start with the sample garage.
const garage = localStore<Garage>(
  'pitstop:v1',
  () => ({ ...(sample(today()) as Pick<Garage, 'vehicles' | 'records'>), sample: true, notified: {} }),
  v => Array.isArray((v as Garage | null)?.vehicles)
)

export const update = garage.set

/** null until the browser has read the saved garage, so the first paint is a skeleton, not the sample. */
export const useGarage = () => useSyncExternalStore(garage.subscribe, garage.read, () => null)

export const itemsFor = (v: Vehicle, records: Service[]) => upcoming(v, records, today()) as Item[]
