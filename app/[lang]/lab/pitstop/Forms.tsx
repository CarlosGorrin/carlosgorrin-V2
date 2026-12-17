'use client'

import { useId, useState, type FormEvent } from 'react'
import { KINDS, INTERVALS, TYPES } from '@/lib/pitstop.mjs'
import type { PitstopDict } from './format'
import { KindIcon, TypeIcon } from './icons'
import { Chips, Field, fieldClass, primaryButton, secondaryButton } from './Sheet'
import { newId, today, type Kind, type Service, type ServiceType, type Vehicle } from './store'

const num = (s: string) => (s.trim() === '' ? null : Number(s))

export function LogForm({
  vehicle,
  preset,
  t,
  onSave,
  onCancel
}: {
  vehicle: Vehicle
  preset: ServiceType
  t: PitstopDict
  onSave: (s: Service) => void
  onCancel: () => void
}) {
  const id = useId()
  const types = (TYPES as ServiceType[]).filter(x => x in INTERVALS[vehicle.kind])
  const [type, setType] = useState(preset)
  const [date, setDate] = useState(today())
  const [km, setKm] = useState(String(vehicle.km))
  const [cost, setCost] = useState('')
  const [shop, setShop] = useState('')
  const [note, setNote] = useState('')
  const [tried, setTried] = useState(false)
  const kmValue = num(km)
  const errors = { km: kmValue === null || kmValue < 0 ? t.log.kmError : '', date: date ? '' : t.log.dateError }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (errors.km || errors.date) return
    onSave({ id: newId(), vehicleId: vehicle.id, type, date, km: kmValue!, cost: num(cost), shop: shop.trim(), note: note.trim() })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Chips
        name={`${id}-type`}
        legend={t.log.type}
        value={type}
        onChange={setType}
        options={types.map(x => ({ id: x, label: t.types[x], icon: <TypeIcon type={x} className="size-4" /> }))}
      />
      <div className="grid grid-cols-2 gap-3">
        <Field id={`${id}-date`} label={t.log.date} error={tried ? errors.date : ''}>
          <input
            id={`${id}-date`}
            type="date"
            value={date}
            max={today()}
            onChange={e => setDate(e.target.value)}
            className={fieldClass}
            aria-invalid={tried && !!errors.date}
          />
        </Field>
        <Field id={`${id}-km`} label={t.log.km} error={tried ? errors.km : ''}>
          <input
            id={`${id}-km`}
            inputMode="numeric"
            value={km}
            onChange={e => setKm(e.target.value.replace(/\D/g, ''))}
            className={fieldClass}
            aria-invalid={tried && !!errors.km}
            aria-describedby={tried && errors.km ? `${id}-km-error` : undefined}
          />
        </Field>
        <Field id={`${id}-cost`} label={t.log.cost}>
          <input
            id={`${id}-cost`}
            inputMode="decimal"
            value={cost}
            onChange={e => setCost(e.target.value.replace(/[^\d.]/g, ''))}
            placeholder="$"
            className={fieldClass}
          />
        </Field>
        <Field id={`${id}-shop`} label={t.log.shop}>
          <input id={`${id}-shop`} value={shop} onChange={e => setShop(e.target.value)} className={fieldClass} />
        </Field>
      </div>
      <Field id={`${id}-note`} label={t.log.note}>
        <textarea id={`${id}-note`} rows={2} value={note} onChange={e => setNote(e.target.value)} className={`${fieldClass} resize-none`} />
      </Field>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className={secondaryButton}>
          {t.log.cancel}
        </button>
        <button type="submit" className={primaryButton}>
          {t.log.save}
        </button>
      </div>
    </form>
  )
}

export function VehicleForm({ t, onSave, onCancel }: { t: PitstopDict; onSave: (v: Vehicle) => void; onCancel: () => void }) {
  const id = useId()
  const [kind, setKind] = useState<Kind>('car')
  const [name, setName] = useState('')
  const [plate, setPlate] = useState('')
  const [km, setKm] = useState('')
  const [tried, setTried] = useState(false)
  const kmValue = num(km)
  const errors = { name: name.trim() ? '' : t.vehicle.nameError, km: kmValue === null ? t.vehicle.kmError : '' }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTried(true)
    if (errors.name || errors.km) return
    onSave({
      id: newId(),
      kind,
      name: name.trim(),
      plate: plate.trim().toUpperCase(),
      km: kmValue!,
      since: { date: today(), km: kmValue! }
    })
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <Chips
        name={`${id}-kind`}
        legend={t.vehicle.kind}
        value={kind}
        onChange={setKind}
        options={(KINDS as Kind[]).map(k => ({ id: k, label: t.kinds[k], icon: <KindIcon kind={k} className="size-4" /> }))}
      />
      <Field id={`${id}-name`} label={t.vehicle.name} error={tried ? errors.name : ''}>
        <input
          id={`${id}-name`}
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder={t.vehicle.namePlaceholder}
          className={fieldClass}
          autoFocus
          aria-invalid={tried && !!errors.name}
          aria-describedby={tried && errors.name ? `${id}-name-error` : undefined}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field id={`${id}-plate`} label={t.vehicle.plate}>
          <input id={`${id}-plate`} value={plate} onChange={e => setPlate(e.target.value)} className={`${fieldClass} uppercase`} />
        </Field>
        <Field id={`${id}-km`} label={t.vehicle.km} error={tried ? errors.km : ''}>
          <input
            id={`${id}-km`}
            inputMode="numeric"
            value={km}
            onChange={e => setKm(e.target.value.replace(/\D/g, ''))}
            className={fieldClass}
            aria-invalid={tried && !!errors.km}
            aria-describedby={tried && errors.km ? `${id}-km-error` : undefined}
          />
        </Field>
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className={secondaryButton}>
          {t.log.cancel}
        </button>
        <button type="submit" className={primaryButton}>
          {t.vehicle.save}
        </button>
      </div>
    </form>
  )
}
