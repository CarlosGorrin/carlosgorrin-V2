// A value saved in this browser that React components subscribe to (useSyncExternalStore), shared across tabs.
// Reads fall back to `initial` when nothing valid is saved or storage is blocked.

/**
 * @template T
 * @param {string} key
 * @param {() => T} initial
 * @param {(v: unknown) => boolean} [valid]
 */
export function localStore(key, initial, valid = v => v != null) {
  /** @type {Set<() => void>} */
  const listeners = new Set()
  /** @type {T | undefined} */
  let cache

  /** @returns {T} */
  const read = () => {
    if (cache !== undefined) return cache
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
      if (valid(saved)) cache = saved
    } catch {}
    return (cache ??= initial())
  }

  /** @param {(v: T) => T} fn */
  const set = fn => {
    cache = fn(read())
    try {
      localStorage.setItem(key, JSON.stringify(cache))
    } catch {}
    listeners.forEach(l => l())
  }

  /** @param {() => void} listener */
  const subscribe = listener => {
    listeners.add(listener)
    // Another tab saved: drop the cache so this one shows it too.
    /** @param {StorageEvent} e */
    const onStorage = e => {
      if (e.key !== key) return
      cache = undefined
      listener()
    }
    addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      removeEventListener('storage', onStorage)
    }
  }

  return { read, set, subscribe }
}
