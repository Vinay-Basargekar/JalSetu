import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, fetchSummaries, hasReported, istDate, markReported, submitReport } from '../../src/reportsApi'

const envelope = (code: string, text: string | null) => ({
  status: code === 'REQ201' ? 'Success' : 'Critical', code, text,
  description: null, userAction: null, recoveryURL: null,
})

const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

function mockFetch(response: Response) {
  const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response)
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => vi.unstubAllGlobals())

describe('fetchSummaries', () => {
  it('requests one locality and day and returns the data array', async () => {
    const data = [{ reportSummaryId: 'x', localityId: 'wakad', date: '2026-12-05', issueType: 'noWater', reportCount: 3, lastReportedDate: null }]
    const fetchMock = mockFetch(json(200, { data, metadata: {} }))
    expect(await fetchSummaries('wakad', '2026-12-05', 'mr')).toEqual(data)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/v1/jalsetu/reportSummaries?localityId=wakad&date=2026-12-05&limit=100')
    expect(init?.headers).toEqual({ 'Accept-Language': 'mr' })
  })

  it('throws ApiError with the envelope on failure', async () => {
    mockFetch(json(400, envelope('REQ400', 'Invalid request.')))
    const error = await fetchSummaries('wakad', 'bad', 'en').catch((caught) => caught)
    expect(error).toBeInstanceOf(ApiError)
    expect(error.envelope.code).toBe('REQ400')
    expect(error.message).toBe('Invalid request.')
  })

  it('throws ApiError without an envelope when the body is not JSON', async () => {
    mockFetch(new Response('Bad gateway', { status: 502 }))
    const error = await fetchSummaries('wakad', '2026-12-05', 'en').catch((caught) => caught)
    expect(error.envelope).toBeNull()
    expect(error.message).toBe('Request failed')
  })
})

describe('submitReport', () => {
  it('posts the issue type and returns the envelope', async () => {
    const fetchMock = mockFetch(json(201, envelope('REQ201', 'Report recorded.')))
    expect((await submitReport('pimple-saudagar', 'lowPressure', 'en'))?.code).toBe('REQ201')
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/v1/jalsetu/localities/pimple-saudagar/reports')
    expect(init?.method).toBe('POST')
    expect(init?.body).toBe(JSON.stringify({ issueType: 'lowPressure' }))
  })

  it('throws ApiError on a rate-limit response', async () => {
    mockFetch(json(403, envelope('REQ403', 'Too many reports.')))
    await expect(submitReport('wakad', 'noWater', 'en')).rejects.toMatchObject({ envelope: { code: 'REQ403' } })
  })
})

describe('istDate', () => {
  it('rolls over at midnight in Pune', () => {
    expect(istDate(new Date('2026-12-05T18:29:00Z'))).toBe('2026-12-05')
    expect(istDate(new Date('2026-12-05T18:30:00Z'))).toBe('2026-12-06')
    expect(istDate()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('report memory', () => {
  it('remembers a report per locality and day', () => {
    const values = new Map<string, string>()
    const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value) } }
    expect(hasReported('wakad', '2026-12-05', storage)).toBe(false)
    markReported('wakad', '2026-12-05', 'noWater', storage)
    expect(hasReported('wakad', '2026-12-05', storage)).toBe(true)
    expect(hasReported('wakad', '2026-12-06', storage)).toBe(false)
  })

  it('treats unavailable storage as not reported and ignores write failures', () => {
    const broken = {
      getItem: () => { throw new Error('blocked') },
      setItem: () => { throw new Error('blocked') },
    }
    expect(hasReported('wakad', '2026-12-05', broken)).toBe(false)
    expect(() => markReported('wakad', '2026-12-05', 'noWater', broken)).not.toThrow()
  })
})
