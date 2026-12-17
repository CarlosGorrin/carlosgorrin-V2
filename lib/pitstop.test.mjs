import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addMonths, sample, upcoming } from './pitstop.mjs'

const today = '2026-12-15'
const car = { id: 'c', kind: 'car', name: 'Car', plate: '', km: 50000, since: { date: '2026-01-01', km: 40000 } }
const rec = (type, date, km) => ({ id: type + date, vehicleId: 'c', type, date, km })
const item = (list, type) => list.find(i => i.type === type)

test('months clamp to the end of shorter months', () => {
  assert.equal(addMonths('2026-01-31', 1), '2026-02-28')
  assert.equal(addMonths('2026-11-15', 2), '2027-01-15')
})

test('without a record, the countdown starts when the vehicle was added', () => {
  const oil = item(upcoming(car, [], today), 'oil')
  assert.equal(oil.kmLeft, 0) // 40,000 + 10,000 - 50,000
  assert.equal(oil.dueDate, '2027-01-01')
  assert.equal(oil.state, 'soon')
})

test('the latest record wins, and km or time, whichever runs out first, decides', () => {
  const list = upcoming(car, [rec('oil', '2025-01-01', 30000), rec('oil', '2026-11-01', 49000)], today)
  const oil = item(list, 'oil')
  assert.equal(oil.kmLeft, 9000)
  assert.equal(oil.state, 'ok')
  assert.equal(oil.by, 'time') // 44 of 365 days beats 1,000 of 10,000 km
})

test('going past either limit makes it overdue', () => {
  assert.equal(item(upcoming(car, [rec('alignment', '2026-06-01', 39000)], today), 'alignment').state, 'overdue') // 11,000 km
  assert.equal(item(upcoming(car, [rec('alignment', '2025-11-01', 49500)], today), 'alignment').state, 'overdue') // 13 months
})

test('items that do not apply to a kind are left out, and the list is most urgent first', () => {
  const moto = { ...car, kind: 'moto' }
  const list = upcoming(moto, [], today)
  assert.ok(!item(list, 'rotation') && !item(list, 'alignment'))
  assert.deepEqual(
    list.map(i => i.progress),
    [...list.map(i => i.progress)].sort((a, b) => b - a)
  )
})

test('the sample garage shows every state', () => {
  const { vehicles, records } = sample(today)
  const states = new Set(vehicles.flatMap(v => upcoming(v, records, today).map(i => i.state)))
  assert.deepEqual([...states].sort(), ['ok', 'overdue', 'soon'])
})
