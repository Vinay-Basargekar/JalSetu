import { FieldValue } from '@google-cloud/firestore'
import { describe, expect, it } from 'vitest'
import { LOCALITY_IDS } from '../../server/lib/localities.mjs'
import { seedMessages } from '../../server/messages.seed.mjs'
import { createFirestoreStore } from '../../server/store/firestore.mjs'
import { createMemoryStore } from '../../server/store/memory.mjs'
import { localities } from '../../src/data.ts'

/** Minimal Firestore double: collections of plain documents, equality queries and batches. */
function fakeFirestore(initial = {}) {
  const docs = { ...initial }
  const writes = []
  const query = (name, filters = []) => ({
    where: (field, op, value) => query(name, [...filters, { field, op, value }]),
    async get() {
      const matches = Object.entries(docs)
        .filter(([path]) => path.startsWith(`${name}/`))
        .filter(([, data]) => filters.every(({ field, value }) => data[field] === value))
      return { docs: matches.map(([path, data]) => ({ id: path.slice(name.length + 1), data: () => data })) }
    },
  })
  const db = {
    collection: (name) => ({
      ...query(name),
      doc: (id = 'auto-id') => ({
        id, path: `${name}/${id}`,
        get: async () => ({ exists: `${name}/${id}` in docs, data: () => docs[`${name}/${id}`] }),
      }),
    }),
    batch: () => {
      const pending = []
      return {
        set: (ref, data, options) => pending.push({ path: ref.path, data, options }),
        commit: async () => { writes.push(...pending) },
      }
    },
  }
  return { db, writes }
}

describe('Firestore store', () => {
  it('writes the report and increments the daily counter in one batch', async () => {
    const { db, writes } = fakeFirestore()
    const result = await createFirestoreStore(db).addReport({
      localityId: 'wakad', issueType: 'noWater', date: '2026-12-05', reportedAt: '2026-12-05T04:30:00Z',
    })
    expect(result).toEqual({ reportId: 'auto-id' })
    expect(writes).toHaveLength(2)
    expect(writes[0]).toEqual({
      path: 'reports/auto-id',
      data: { localityId: 'wakad', issueType: 'noWater', reportedDate: '2026-12-05', createdDate: '2026-12-05T04:30:00Z' },
      options: undefined,
    })
    expect(writes[1].path).toBe('reportSummaries/wakad_2026-12-05_noWater')
    expect(writes[1].options).toEqual({ merge: true })
    expect(writes[1].data.reportCount.isEqual(FieldValue.increment(1))).toBe(true)
  })

  it('queries summaries with only the filters provided', async () => {
    const { db } = fakeFirestore({
      'reportSummaries/wakad_2026-12-05_noWater': { localityId: 'wakad', date: '2026-12-05', issueType: 'noWater', reportCount: 3 },
      'reportSummaries/ravet_2026-12-05_noWater': { localityId: 'ravet', date: '2026-12-05', issueType: 'noWater', reportCount: 1 },
    })
    const store = createFirestoreStore(db)
    expect(await store.listSummaries({ localityId: 'wakad', date: undefined, issueType: undefined })).toEqual([
      { reportSummaryId: 'wakad_2026-12-05_noWater', localityId: 'wakad', date: '2026-12-05', issueType: 'noWater', reportCount: 3 },
    ])
    expect(await store.listSummaries({})).toHaveLength(2)
  })

  it('reads messages by code and locale', async () => {
    const { db } = fakeFirestore({ 'messages/REQ201_mr': { text: 'नोंद झाली.' } })
    const store = createFirestoreStore(db)
    expect(await store.getMessage('REQ201', 'mr')).toEqual({ text: 'नोंद झाली.' })
    expect(await store.getMessage('REQ201', 'en')).toBeNull()
  })
})

describe('memory store', () => {
  it('counts reports per locality, day and issue type', async () => {
    const store = createMemoryStore({ messages: {} })
    const entry = { localityId: 'ravet', issueType: 'noWater', date: '2026-12-05', reportedAt: '2026-12-05T01:00:00Z' }
    await store.addReport(entry)
    const { reportId } = await store.addReport({ ...entry, reportedAt: '2026-12-05T02:00:00Z' })
    expect(reportId).toMatch(/^[0-9a-f-]{36}$/)
    expect(await store.listSummaries({ issueType: 'noWater' })).toEqual([{
      reportSummaryId: 'ravet_2026-12-05_noWater', localityId: 'ravet', date: '2026-12-05', issueType: 'noWater',
      reportCount: 2, lastReportedDate: '2026-12-05T02:00:00Z',
    }])
    expect(await store.listSummaries({ issueType: 'lowPressure' })).toEqual([])
    expect(await store.getMessage('REQ201', 'en')).toBeNull()
  })
})

describe('reference data', () => {
  it('accepts reports for exactly the localities the frontend lists', () => {
    expect([...LOCALITY_IDS].sort()).toEqual(localities.map(({ id }) => id).sort())
  })

  it('has English and Marathi text for every code the API returns', () => {
    for (const code of ['REQ201', 'REQ400', 'REQ403', 'REQ404', 'REQ408', 'REQ500']) {
      for (const locale of ['en', 'mr']) {
        const message = seedMessages[`${code}_${locale}`]
        expect(message, `${code}_${locale}`).toBeDefined()
        expect(Object.values(message).every((value) => typeof value === 'string' && value.length > 0)).toBe(true)
      }
    }
  })
})
