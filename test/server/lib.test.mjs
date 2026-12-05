import { describe, expect, it, vi } from 'vitest'
import { paginated, statusMessage } from '../../server/lib/envelope.mjs'
import { createMessageCatalog, isValidAcceptLanguage, negotiateLocale } from '../../server/lib/i18n.mjs'
import { createRateLimiter } from '../../server/lib/rateLimit.mjs'
import { querySummaries, toSummary } from '../../server/lib/summaries.mjs'
import { isoUtc, istDate } from '../../server/lib/time.mjs'
import { isValidDate, parseReportBody, parseSort, parseSummaryQuery, ValidationError } from '../../server/lib/validate.mjs'

describe('negotiateLocale', () => {
  it.each([
    [undefined, 'en'],
    ['', 'en'],
    ['mr', 'mr'],
    ['mr-IN', 'mr'],
    ['en-GB,mr;q=0.9', 'en'],
    ['hi, mr;q=0.4, en;q=0.3', 'mr'],
    ['en;q=0.2, mr;q=0.8', 'mr'],
    ['mr;q=0, en', 'en'],
    ['mr;q=abc, en;q=0.1', 'en'],
    ['*', 'en'],
    ['fr, de', 'en'],
  ])('%s → %s', (header, locale) => expect(negotiateLocale(header)).toBe(locale))

  it('validates the header against the allowlist', () => {
    expect(isValidAcceptLanguage(undefined)).toBe(true)
    expect(isValidAcceptLanguage('mr-IN,en;q=0.8')).toBe(true)
    expect(isValidAcceptLanguage('en"; drop')).toBe(false)
    expect(isValidAcceptLanguage('a'.repeat(300))).toBe(false)
  })
})

describe('createMessageCatalog', () => {
  const message = { text: 't', description: 'd', userAction: 'u' }

  it('caches lookups until the TTL expires', async () => {
    let time = 0
    const store = { getMessage: vi.fn(async () => message) }
    const catalog = createMessageCatalog(store, { ttlMs: 100, now: () => time })
    await catalog.get('REQ201', 'en')
    await catalog.get('REQ201', 'en')
    expect(store.getMessage).toHaveBeenCalledTimes(1)
    time = 150
    await catalog.get('REQ201', 'en')
    expect(store.getMessage).toHaveBeenCalledTimes(2)
  })

  it('falls back to English when a translation is missing', async () => {
    const store = { getMessage: async (_code, locale) => (locale === 'en' ? message : null) }
    expect(await createMessageCatalog(store).get('REQ201', 'mr')).toBe(message)
  })

  it('returns null when no English message exists', async () => {
    const store = { getMessage: async () => null }
    expect(await createMessageCatalog(store).get('REQ201', 'en')).toBeNull()
  })
})

describe('statusMessage', () => {
  it('fills placeholders and leaves unknown ones in place', async () => {
    const catalog = { get: async () => ({ text: 'Bad {field}', description: '{field} {other}', userAction: null }) }
    expect(await statusMessage(catalog, 'REQ400', 'en', { field: 'limit' })).toEqual({
      status: 'Critical', code: 'REQ400', text: 'Bad limit', description: 'limit {other}', userAction: null,
      recoveryURL: '/docs/errors/REQ400',
    })
  })

  it('uses Informational for REQ202 and no recovery URL for success codes', async () => {
    const catalog = { get: async () => null }
    expect(await statusMessage(catalog, 'REQ202', 'en')).toMatchObject({ status: 'Informational', recoveryURL: null })
  })
})

describe('paginated', () => {
  const items = Array.from({ length: 25 }, (_, index) => index)

  it('builds links that keep other query parameters', () => {
    const page = paginated(items, { offset: 10, limit: 5, basePath: '/x', query: { offset: '10', limit: '5', localityId: 'wakad' } })
    expect(page.data).toEqual([10, 11, 12, 13, 14])
    expect(page.metadata.links).toEqual({
      self: '/x?offset=10&limit=5&localityId=wakad',
      next: '/x?offset=15&limit=5&localityId=wakad',
      prev: '/x?offset=5&limit=5&localityId=wakad',
    })
  })

  it('clamps prev to zero and returns empty data past the end', () => {
    expect(paginated(items, { offset: 3, limit: 10, basePath: '/x', query: {} }).metadata.links.prev).toBe('/x?offset=0&limit=10')
    const beyond = paginated(items, { offset: 40, limit: 10, basePath: '/x', query: {} })
    expect(beyond.data).toEqual([])
    expect(beyond.metadata.links.next).toBeNull()
  })
})

describe('createRateLimiter', () => {
  it('allows max requests per window per key', () => {
    let time = 0
    const allow = createRateLimiter({ max: 2, windowMs: 1000, now: () => time })
    expect([allow('a'), allow('a'), allow('a'), allow('b')]).toEqual([true, true, false, true])
    time = 1000
    expect(allow('a')).toBe(true)
  })

  it('prunes expired keys once the map grows large', () => {
    let time = 0
    const allow = createRateLimiter({ max: 1, windowMs: 10, now: () => time })
    for (let i = 0; i <= 10_000; i++) allow(`ip-${i}`)
    time = 20
    expect(allow('fresh')).toBe(true)
    expect(allow('ip-1')).toBe(true) // pruned, so it starts a new window
  })
})

describe('summaries', () => {
  const rows = [
    { reportSummaryId: 'c', localityId: 'Ravet', reportCount: 2, lastReportedDate: null },
    { reportSummaryId: 'a', localityId: 'wakad', reportCount: 2, lastReportedDate: '2026-12-05T01:00:00Z' },
    { reportSummaryId: 'b', localityId: null, reportCount: 5, lastReportedDate: '2026-12-05T02:00:00Z' },
  ].map(toSummary)

  it('keeps null values last in both directions', () => {
    const asc = querySummaries(rows, { sort: [{ key: 'lastReportedDate', direction: 'asc' }] })
    const desc = querySummaries(rows, { sort: [{ key: 'lastReportedDate', direction: 'desc' }] })
    expect(asc.map((row) => row.reportSummaryId)).toEqual(['a', 'b', 'c'])
    expect(desc.map((row) => row.reportSummaryId)).toEqual(['b', 'a', 'c'])
  })

  it('breaks ties by ID and skips rows without a locality in search', () => {
    expect(querySummaries(rows, { sort: [{ key: 'reportCount', direction: 'asc' }] }).map((row) => row.reportSummaryId)).toEqual(['a', 'c', 'b'])
    expect(querySummaries(rows, { contains: 'rav', sort: [] }).map((row) => row.reportSummaryId)).toEqual(['c'])
  })
})

describe('time', () => {
  it('uses the Pune calendar day', () => {
    expect(istDate(new Date('2026-12-05T18:29:59Z'))).toBe('2026-12-05')
    expect(istDate(new Date('2026-12-05T18:30:00Z'))).toBe('2026-12-06')
  })

  it('formats UTC timestamps without milliseconds', () => {
    expect(isoUtc(new Date('2025-11-10T09:21:00.123Z'))).toBe('2025-11-10T09:21:00Z')
  })
})

describe('validate', () => {
  it('parses a full summary query', () => {
    expect(parseSummaryQuery({ offset: '5', limit: '20', localityId: 'wakad', date: '2026-12-05', issueType: 'noWater', localityId_contains: 'WAK', sort: 'date:desc' })).toEqual({
      offset: 5, limit: 20, sort: [{ key: 'date', direction: 'desc' }],
      filters: { localityId: 'wakad', date: '2026-12-05', issueType: 'noWater' }, contains: 'wak',
    })
  })

  it('applies defaults', () => {
    expect(parseSummaryQuery({})).toMatchObject({ offset: 0, limit: 10, sort: [], contains: undefined })
    expect(parseSort(undefined)).toEqual([])
  })

  it('checks real calendar dates', () => {
    expect(isValidDate('2028-02-29')).toBe(true)
    expect(isValidDate('2026-02-29')).toBe(false)
    expect(isValidDate('2026-13-01')).toBe(false)
    expect(isValidDate('05-12-2026')).toBe(false)
  })

  it('sanitizes field names it echoes back', () => {
    expect(() => parseSummaryQuery({ '<b>': 'x' })).toThrow(ValidationError)
    try { parseSummaryQuery({ '<b>': 'x' }) } catch (error) { expect(error.field).toBe('b') }
    expect(new ValidationError('<>').field).toBe('query')
  })

  it('accepts only the issueType field in report bodies', () => {
    expect(parseReportBody({ issueType: 'dirtyWater' })).toEqual({ issueType: 'dirtyWater' })
    expect(() => parseReportBody(null)).toThrow('Invalid body')
    expect(() => parseReportBody({ issueType: 5 })).toThrow('Invalid issueType')
  })
})
