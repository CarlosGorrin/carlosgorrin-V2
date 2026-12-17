import { test } from 'node:test'
import assert from 'node:assert/strict'
import en from '../content/en.json' with { type: 'json' }
import es from '../content/es.json' with { type: 'json' }

// Every key path, with array lengths, so a missing or extra translation fails here instead of on the page.
const shape = (v, path = '') =>
  Array.isArray(v)
    ? [`${path}[${v.length}]`, ...v.flatMap((x, i) => shape(x, `${path}[${i}]`))]
    : v && typeof v === 'object'
      ? Object.entries(v).flatMap(([k, x]) => shape(x, `${path}.${k}`))
      : [path]

test('en.json and es.json have the same keys', () => {
  assert.deepEqual(shape(es).sort(), shape(en).sort())
})

test('placeholders match between languages', () => {
  const holes = d =>
    Object.fromEntries(
      shape(d).map(p => [
        p,
        String(
          p
            .split(/[.[\]]/)
            .filter(Boolean)
            .reduce((o, k) => o?.[k], d)
        )
          .match(/\{\w+\}/g)
          ?.join() ?? ''
      ])
    )
  assert.deepEqual(holes(es), holes(en))
})
