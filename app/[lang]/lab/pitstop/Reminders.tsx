'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import type { PitstopDict } from './format'
import { BellIcon } from './icons'
import { secondaryButton } from './Sheet'
import { itemsFor, today, update, type Garage } from './store'

type Permission = NotificationPermission | 'unsupported'
const noop = () => () => {}

// shortcut: notifications fire while Pitstop is open in a tab; reminders with the page closed need a service worker and push, add them if this becomes an installed app.
export function Reminders({ garage, t }: { garage: Garage; t: PitstopDict }) {
  // The browser's answer on load (null while server rendering), then whatever the user chose here.
  const initial = useSyncExternalStore(
    noop,
    () => ('Notification' in window ? Notification.permission : 'unsupported') as Permission,
    () => null
  )
  const [chosen, setPermission] = useState<Permission | null>(null)
  const permission = chosen ?? initial

  // One notification per item and state per day, remembered across visits.
  useEffect(() => {
    if (permission !== 'granted' || garage.sample) return
    const day = today()
    const fresh: Record<string, string> = {}
    for (const v of garage.vehicles) {
      for (const i of itemsFor(v, garage.records)) {
        const key = `${v.id}:${i.type}:${i.state}`
        if (i.state === 'ok' || garage.notified[key] === day) continue
        new Notification(`${v.name}: ${t.types[i.type]}`, { body: t.reminders[i.state], tag: key })
        fresh[key] = day
      }
    }
    if (Object.keys(fresh).length) update(g => ({ ...g, notified: { ...g.notified, ...fresh } }))
  }, [permission, garage, t])

  if (permission === null || permission === 'unsupported') return null
  const on = permission === 'granted'
  return (
    <button
      type="button"
      disabled={permission === 'denied'}
      aria-pressed={on}
      onClick={() => !on && Notification.requestPermission().then(setPermission)}
      title={permission === 'denied' ? t.reminders.blocked : undefined}
      className={`${secondaryButton} disabled:cursor-not-allowed disabled:opacity-60`}
    >
      <BellIcon className={`size-4 ${on ? 'text-(--ps-accent)' : ''}`} />
      <span className="hidden sm:inline">{permission === 'denied' ? t.reminders.blocked : on ? t.reminders.on : t.reminders.off}</span>
    </button>
  )
}
