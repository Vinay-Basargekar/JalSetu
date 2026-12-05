/**
 * Fixed-window, in-memory limiter. Keys (client IPs) live only in this process's
 * memory and are never written to the datastore.
 */
export function createRateLimiter({ max, windowMs, now = Date.now }) {
  const hits = new Map()
  return function allow(key) {
    const time = now()
    if (hits.size > 10_000) {
      for (const [stale, entry] of hits) if (entry.resetAt <= time) hits.delete(stale)
    }
    const entry = hits.get(key)
    if (!entry || entry.resetAt <= time) {
      hits.set(key, { count: 1, resetAt: time + windowMs })
      return true
    }
    entry.count += 1
    return entry.count <= max
  }
}
