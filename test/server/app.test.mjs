import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import request from 'supertest'
import swaggerUi from 'swagger-ui-express'
import { createApp } from '../../server/app.mjs'
import { createMemoryStore } from '../../server/store/memory.mjs'

const NOW = new Date('2026-12-05T04:30:00Z') // 10:00 in Pune
const TODAY = '2026-12-05'
const reports = (id) => `/api/v1/jalsetu/localities/${id}/reports`
const SUMMARIES = '/api/v1/jalsetu/reportSummaries'
const ENVELOPE_KEYS = ['status', 'code', 'text', 'description', 'userAction', 'recoveryURL']

function build(options = {}) {
  const store = options.store ?? createMemoryStore()
  return { store, app: createApp({ store, now: () => NOW, ...options }) }
}

const post = (app, id, body) => request(app).post(reports(id)).send(body)

async function seed(app, entries) {
  for (const [id, issueType, times = 1] of entries) {
    for (let i = 0; i < times; i++) expect((await post(app, id, { issueType })).status).toBe(201)
  }
}

afterEach(() => vi.restoreAllMocks())

describe('health and static', () => {
  it('keeps /healthz and security headers', async () => {
    const response = await request(build().app).get('/healthz')
    expect(response.status).toBe(200)
    expect(response.body).toEqual({ status: 'ok' })
    expect(response.headers['x-content-type-options']).toBe('nosniff')
    expect(response.headers['x-powered-by']).toBeUndefined()
  })

  it('serves the built frontend and a text 404 elsewhere', async () => {
    const dist = mkdtempSync(join(tmpdir(), 'jalsetu-dist-')) + '/'
    writeFileSync(join(dist, 'index.html'), '<!doctype html><title>JalSetu</title>')
    const { app } = build({ distDir: dist })
    expect((await request(app).get('/')).text).toContain('JalSetu')
    const missing = await request(app).get('/missing')
    expect(missing.status).toBe(404)
    expect(missing.text).toBe('Not found')
  })
})

describe('POST /localities/{localityId}/reports', () => {
  it('records a report and returns the REQ201 envelope', async () => {
    const { app, store } = build()
    const response = await post(app, 'wakad', { issueType: 'noWater' })
    expect(response.status).toBe(201)
    expect(Object.keys(response.body)).toEqual(ENVELOPE_KEYS)
    expect(response.body).toMatchObject({ status: 'Success', code: 'REQ201', text: 'Report recorded.', recoveryURL: null })
    expect(response.headers['cache-control']).toBe('no-store')
    expect(await store.listSummaries({})).toEqual([{
      reportSummaryId: `wakad_${TODAY}_noWater`, localityId: 'wakad', date: TODAY,
      issueType: 'noWater', reportCount: 1, lastReportedDate: '2026-12-05T04:30:00Z',
    }])
  })

  it('localizes the envelope from Accept-Language and falls back to English', async () => {
    const { app } = build()
    const marathi = await post(app, 'wakad', { issueType: 'noWater' }).set('Accept-Language', 'mr-IN,en;q=0.5')
    expect(marathi.body.text).toBe('नोंद झाली.')
    expect(marathi.body.code).toBe('REQ201')
    expect(marathi.headers['content-language']).toBe('mr')
    const french = await post(app, 'wakad', { issueType: 'noWater' }).set('Accept-Language', 'fr')
    expect(french.body.text).toBe('Report recorded.')
  })

  it.each([
    ['unknown issue type', { issueType: 'flood' }, 'issueType'],
    ['missing issue type', {}, 'issueType'],
    ['extra field', { issueType: 'noWater', name: 'x' }, 'body'],
    ['array body', [{ issueType: 'noWater' }], 'body'],
  ])('rejects %s with REQ400', async (_name, body, field) => {
    const response = await post(build().app, 'wakad', body)
    expect(response.status).toBe(400)
    expect(response.body).toMatchObject({ status: 'Critical', code: 'REQ400', recoveryURL: '/docs/errors/REQ400' })
    expect(response.body.description).toBe(`The ${field} value is not allowed.`)
  })

  it('rejects non-JSON, malformed and oversized bodies', async () => {
    const { app } = build()
    const text = await request(app).post(reports('wakad')).set('Content-Type', 'text/plain').send('noWater')
    expect(text.status).toBe(400)
    const malformed = await request(app).post(reports('wakad')).set('Content-Type', 'application/json').send('{bad')
    expect(malformed.body.code).toBe('REQ400')
    const huge = await post(app, 'wakad', { issueType: 'x'.repeat(5000) })
    expect(huge.body.code).toBe('REQ400')
  })

  it('rejects locality IDs outside the character allowlist', async () => {
    const response = await post(build().app, 'Wakad!', { issueType: 'noWater' })
    expect(response.status).toBe(400)
    expect(response.body.description).toBe('The localityId value is not allowed.')
  })

  it('returns REQ404 for an unknown locality', async () => {
    const response = await post(build().app, 'baner', { issueType: 'noWater' })
    expect(response.status).toBe(404)
    expect(response.body).toMatchObject({ code: 'REQ404', recoveryURL: '/docs/errors/REQ404' })
    expect(response.body.description).toBe('Nothing exists at /api/v1/jalsetu/localities/baner.')
  })

  it('returns REQ403 once a client exceeds the rate limit', async () => {
    const { app } = build({ rateLimit: { max: 2, windowMs: 60_000 } })
    await seed(app, [['wakad', 'noWater', 2]])
    const limited = await post(app, 'wakad', { issueType: 'noWater' })
    expect(limited.status).toBe(403)
    expect(limited.body).toMatchObject({ code: 'REQ403', text: 'Too many reports.' })
  })

  it('rate-limits per forwarded client IP behind Cloud Run', async () => {
    const { app } = build({ rateLimit: { max: 1, windowMs: 60_000 }, trustProxy: true })
    const first = await post(app, 'wakad', { issueType: 'noWater' }).set('X-Forwarded-For', '203.0.113.1')
    const second = await post(app, 'wakad', { issueType: 'noWater' }).set('X-Forwarded-For', '203.0.113.2')
    const repeat = await post(app, 'wakad', { issueType: 'noWater' }).set('X-Forwarded-For', '203.0.113.1')
    expect([first.status, second.status, repeat.status]).toEqual([201, 201, 403])
  })

  it('returns REQ500 when the datastore fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const store = createMemoryStore()
    store.addReport = async () => { throw new Error('datastore down') }
    const response = await post(build({ store }).app, 'wakad', { issueType: 'noWater' })
    expect(response.status).toBe(500)
    expect(response.body).toMatchObject({ code: 'REQ500', text: 'Internal server error.', recoveryURL: '/docs/errors/REQ500' })
  })

  it('still returns a complete envelope when translations cannot be read', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const store = createMemoryStore()
    store.getMessage = async () => { throw new Error('messages unavailable') }
    const response = await post(build({ store }).app, 'wakad', { issueType: 'noWater' })
    expect(response.status).toBe(201)
    expect(response.body).toEqual({ status: 'Success', code: 'REQ201', text: null, description: null, userAction: null, recoveryURL: null })
  })
})

describe('GET /reportSummaries', () => {
  it('returns an empty paginated collection', async () => {
    const response = await request(build().app).get(SUMMARIES)
    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      data: [],
      metadata: {
        offset: 0, limit: 10, totalCount: 0,
        links: { self: `${SUMMARIES}?offset=0&limit=10`, next: null, prev: null },
      },
    })
  })

  it('filters by localityId, date and issueType (ANDed)', async () => {
    const { app } = build()
    await seed(app, [['wakad', 'noWater', 2], ['wakad', 'lowPressure'], ['ravet', 'noWater']])
    const response = await request(app).get(SUMMARIES).query({ localityId: 'wakad', date: TODAY, issueType: 'noWater' })
    expect(response.body.data).toEqual([expect.objectContaining({ localityId: 'wakad', issueType: 'noWater', reportCount: 2 })])
    const otherDay = await request(app).get(SUMMARIES).query({ date: '2026-12-04' })
    expect(otherDay.body.metadata.totalCount).toBe(0)
  })

  it('searches localityId case-insensitively', async () => {
    const { app } = build()
    await seed(app, [['pimple-saudagar', 'noWater'], ['wakad', 'noWater']])
    const response = await request(app).get(SUMMARIES).query({ localityId_contains: 'PIMPLE-S' })
    expect(response.body.data.map((item) => item.localityId)).toEqual(['pimple-saudagar'])
  })

  it('sorts by allowlisted keys with the ID as a deterministic tie-breaker', async () => {
    const { app } = build()
    await seed(app, [['wakad', 'noWater', 3], ['ravet', 'lowPressure'], ['ravet', 'noWater'], ['chikhali', 'dirtyWater', 2]])
    const byCount = await request(app).get(SUMMARIES).query({ sort: 'reportCount:desc' })
    expect(byCount.body.data.map((item) => item.reportSummaryId)).toEqual([
      `wakad_${TODAY}_noWater`, `chikhali_${TODAY}_dirtyWater`, `ravet_${TODAY}_lowPressure`, `ravet_${TODAY}_noWater`,
    ])
    const multi = await request(app).get(SUMMARIES).query({ sort: 'localityId,issueType:desc' })
    expect(multi.body.data.map((item) => `${item.localityId}:${item.issueType}`)).toEqual([
      'chikhali:dirtyWater', 'ravet:noWater', 'ravet:lowPressure', 'wakad:noWater',
    ])
  })

  it('paginates with offset/limit and next/prev links', async () => {
    const { app } = build()
    await seed(app, [['wakad', 'noWater'], ['ravet', 'noWater'], ['chikhali', 'noWater'], ['thergaon', 'noWater'], ['kalewadi', 'noWater']])
    const middle = await request(app).get(SUMMARIES).query({ offset: 2, limit: 2, sort: 'localityId' })
    expect(middle.body.data.map((item) => item.localityId)).toEqual(['ravet', 'thergaon'])
    expect(middle.body.metadata).toEqual({
      offset: 2, limit: 2, totalCount: 5,
      links: {
        self: `${SUMMARIES}?offset=2&limit=2&sort=localityId`,
        next: `${SUMMARIES}?offset=4&limit=2&sort=localityId`,
        prev: `${SUMMARIES}?offset=0&limit=2&sort=localityId`,
      },
    })
    const last = await request(app).get(SUMMARIES).query({ offset: 4, limit: 2 })
    expect(last.body.metadata.links.next).toBeNull()
  })

  it('returns every attribute, using null for missing values', async () => {
    const store = createMemoryStore()
    store.listSummaries = async () => [{ reportSummaryId: 'legacy' }]
    const response = await request(build({ store }).app).get(SUMMARIES)
    expect(response.body.data).toEqual([{
      reportSummaryId: 'legacy', localityId: null, date: null, issueType: null, reportCount: 0, lastReportedDate: null,
    }])
  })

  it.each([
    ['limit above 100', 'limit=101', 'limit'],
    ['limit of zero', 'limit=0', 'limit'],
    ['negative offset', 'offset=-1', 'offset'],
    ['unknown parameter', 'status=open', 'status'],
    ['repeated parameter', 'localityId=wakad&localityId=ravet', 'localityId'],
    ['sort key not on the allowlist', 'sort=secret:asc', 'sort'],
    ['bad sort direction', 'sort=date:down', 'sort'],
    ['impossible date', 'date=2026-02-30', 'date'],
    ['unknown issue type', 'issueType=flood', 'issueType'],
    ['wildcard in search', 'localityId_contains=wa%25', 'localityId_contains'],
  ])('rejects %s with REQ400', async (_name, query, field) => {
    const response = await request(build().app).get(`${SUMMARIES}?${query}`)
    expect(response.status).toBe(400)
    expect(response.body.code).toBe('REQ400')
    expect(response.body.description).toBe(`The ${field} value is not allowed.`)
  })

  it('rejects an Accept-Language header outside the allowlist', async () => {
    const response = await request(build().app).get(SUMMARIES).set('Accept-Language', '<script>')
    expect(response.status).toBe(400)
    expect(response.body.description).toBe('The Accept-Language value is not allowed.')
  })

  it('returns REQ408 when the datastore is too slow', async () => {
    const store = createMemoryStore()
    store.listSummaries = () => new Promise((resolve) => setTimeout(() => resolve([]), 80))
    const response = await request(build({ store, timeoutMs: 10 }).app).get(SUMMARIES)
    expect(response.status).toBe(408)
    expect(response.body).toMatchObject({ code: 'REQ408', recoveryURL: '/docs/errors/REQ408' })
    await new Promise((resolve) => setTimeout(resolve, 100)) // late result must not crash the app
  })
})

describe('unknown API routes', () => {
  it('returns REQ404 envelopes inside and outside the service', async () => {
    const { app } = build()
    const inside = await request(app).get('/api/v1/jalsetu/devices')
    expect(inside.status).toBe(404)
    expect(inside.body.description).toBe('Nothing exists at /api/v1/jalsetu/devices.')
    const outside = await request(app).get('/api/v2/jalsetu/reportSummaries')
    expect(outside.status).toBe(404)
    expect(outside.body.code).toBe('REQ404')
  })
})

describe('docs', () => {
  const docs = [swaggerUi.serve, swaggerUi.setup({ openapi: '3.0.3', info: { title: 'Test', version: '1' }, paths: {} })]

  it('serves interactive docs and error pages', async () => {
    const { app } = build({ docs })
    const page = await request(app).get('/docs/')
    expect(page.status).toBe(200)
    expect(page.text).toContain('swagger')
    const error = await request(app).get('/docs/errors/REQ404')
    expect(error.status).toBe(200)
    expect(error.text).toContain('HTTP 404')
    expect((await request(app).get('/docs/errors/REQ999')).status).toBe(404)
  })
})
