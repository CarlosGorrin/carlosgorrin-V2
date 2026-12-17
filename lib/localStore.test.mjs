import assert from 'node:assert/strict'
import { test } from 'node:test'
import { localStore } from './localStore.mjs'

const data = new Map()
globalThis.localStorage = { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}

test('falls back, saves, notifies and ignores invalid data', () => {
  data.set('bad', '{"nope":1}')
  const s = localStore(
    'bad',
    () => ({ list: [] }),
    v => Array.isArray(v?.list)
  )
  assert.deepEqual(s.read(), { list: [] })

  let calls = 0
  s.subscribe(() => calls++)
  s.set(v => ({ list: [...v.list, 1] }))
  assert.equal(data.get('bad'), '{"list":[1]}')
  assert.equal(calls, 1)

  // An older number saved as plain text still reads back.
  data.set('best', '120')
  assert.equal(localStore('best', () => 0).read(), 120)
})
