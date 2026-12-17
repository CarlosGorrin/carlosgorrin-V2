// Pitstop: maintenance reminders worked out from what was logged. Pure, so it runs the same in tests and in the browser.

export const KINDS = ['car', 'moto', 'truck']
export const TYPES = ['oil', 'rotation', 'alignment', 'brakes', 'tires', 'battery', 'tune']

// [km, months] until the next one; null where a limit doesn't apply, a missing type doesn't apply to that kind at all.
// shortcut: typical intervals for every vehicle of a kind; make them editable per vehicle once someone needs a different schedule.
export const INTERVALS = {
  car: {
    oil: [10000, 12],
    rotation: [10000, null],
    alignment: [10000, 12],
    brakes: [30000, 24],
    tires: [50000, 60],
    battery: [null, 36],
    tune: [20000, 24]
  },
  moto: { oil: [4000, 6], brakes: [15000, 24], tires: [15000, 48], battery: [null, 24], tune: [8000, 12] },
  truck: {
    oil: [20000, 6],
    rotation: [15000, null],
    alignment: [15000, 6],
    brakes: [40000, 12],
    tires: [80000, 48],
    battery: [null, 24],
    tune: [30000, 12]
  }
}

const DAY = 86400000
export const toDay = d => new Date(`${d}T00:00:00Z`)
export const iso = d => d.toISOString().slice(0, 10)
export const days = (from, to) => Math.round((toDay(to) - toDay(from)) / DAY)
export function addMonths(date, n) {
  const d = toDay(date)
  const day = d.getUTCDate()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() + n)
  // Clamp to the last day of the month, so Jan 31 + 1 month is Feb 28, not Mar 3.
  d.setUTCDate(Math.min(day, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()))
  return iso(d)
}
export const addDays = (date, n) => iso(new Date(toDay(date).getTime() + n * DAY))

export const SOON = 0.85 // share of the interval used before an item turns "soon"

/** Every maintenance item that applies to the vehicle, most urgent first. */
export function upcoming(vehicle, records, today) {
  const mine = records.filter(r => r.vehicleId === vehicle.id)
  return Object.entries(INTERVALS[vehicle.kind])
    .map(([type, [km, months]]) => {
      // Latest by odometer, then date: that's the one the next service counts from.
      const last = mine.filter(r => r.type === type).sort((a, b) => b.km - a.km || b.date.localeCompare(a.date))[0] ?? null
      const from = last ?? vehicle.since
      const kmLeft = km === null ? null : from.km + km - vehicle.km
      const dueDate = months === null ? null : addMonths(from.date, months)
      const daysLeft = dueDate === null ? null : days(today, dueDate)
      const usedKm = km === null ? 0 : (vehicle.km - from.km) / km
      const usedTime = dueDate === null ? 0 : days(from.date, today) / Math.max(1, days(from.date, dueDate))
      const progress = Math.max(usedKm, usedTime, 0)
      const state = (kmLeft !== null && kmLeft < 0) || (daysLeft !== null && daysLeft < 0) ? 'overdue' : progress >= SOON ? 'soon' : 'ok'
      return { type, kmLeft, dueDate, daysLeft, progress, state, by: usedKm >= usedTime ? 'km' : 'time', last }
    })
    .sort((a, b) => b.progress - a.progress)
}

/** Sample garage, dated relative to today so the demo always shows a mix of states. */
export function sample(today) {
  const ago = (d, km, base) => ({ date: addDays(today, -d), km: base - km })
  const car = { id: 'car', kind: 'car', name: 'Corolla', plate: 'AB 123 CD', km: 48200, since: ago(760, 28200, 48200) }
  const moto = { id: 'moto', kind: 'moto', name: 'CB 190R', plate: 'A123 BCD', km: 12400, since: ago(540, 9400, 12400) }
  const rec = (v, type, d, km, cost, shop, note = '') => ({
    id: `${v.id}-${type}-${d}`,
    vehicleId: v.id,
    type,
    ...ago(d, km, v.km),
    cost,
    shop,
    note
  })
  return {
    vehicles: [car, moto],
    records: [
      rec(car, 'oil', 300, 9100, 85, 'Quick Lube', '5W-30 synthetic'),
      rec(car, 'rotation', 120, 3800, 30, 'Tire Pro'),
      rec(car, 'alignment', 400, 11200, 60, 'Tire Pro'),
      rec(car, 'brakes', 330, 16500, 240, 'Brake Center'),
      rec(car, 'battery', 975, 26000, 150, 'Quick Lube'),
      rec(car, 'tune', 210, 7400, 320, 'Dealer service'),
      rec(moto, 'oil', 190, 4300, 40, 'Moto Garage'),
      rec(moto, 'tires', 260, 6100, 180, 'Moto Garage'),
      rec(moto, 'tune', 150, 2900, 120, 'Moto Garage')
    ]
  }
}
