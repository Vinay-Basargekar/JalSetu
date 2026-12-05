export const SUPPORTED_LOCALES = ['en', 'mr']
export const DEFAULT_LOCALE = 'en'

const ACCEPT_LANGUAGE_ALLOWED = /^[A-Za-z0-9*,;=. -]{0,256}$/

export const isValidAcceptLanguage = (header) => header === undefined || ACCEPT_LANGUAGE_ALLOWED.test(header)

/** Picks exactly one supported locale from an Accept-Language header. Unsupported or missing → English. */
export function negotiateLocale(header) {
  if (!header) return DEFAULT_LOCALE
  const ranges = header.split(',')
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(';')
      const weight = params.map((param) => param.trim()).find((param) => param.startsWith('q='))
      const q = weight === undefined ? 1 : Number(weight.slice(2))
      return { tag: tag.trim().toLowerCase(), q: Number.isFinite(q) ? q : 0, index }
    })
    .filter(({ tag, q }) => tag && q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index)
  for (const { tag } of ranges) {
    const primary = tag.split('-')[0]
    if (SUPPORTED_LOCALES.includes(primary)) return primary
  }
  return DEFAULT_LOCALE
}

/** Runtime message lookup backed by the datastore, cached per instance. Falls back to English. */
export function createMessageCatalog(store, { ttlMs = 5 * 60_000, now = Date.now } = {}) {
  const cache = new Map()

  async function load(code, locale) {
    const key = `${code}_${locale}`
    const hit = cache.get(key)
    if (hit && hit.expires > now()) return hit.value
    const value = await store.getMessage(code, locale)
    cache.set(key, { value, expires: now() + ttlMs })
    return value
  }

  return {
    async get(code, locale) {
      const message = await load(code, locale)
      if (message || locale === DEFAULT_LOCALE) return message
      return load(code, DEFAULT_LOCALE)
    },
  }
}
