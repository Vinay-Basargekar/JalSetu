import { describe, expect, it } from 'vitest'
import { words } from '../../src/data'
import { formatNoticeTime, noticesFor, supplyStatus } from '../../src/supply'
import type { SupplyNotice, SupplySchedule } from '../../src/supply'

const source = { label: 'PCMC press note', url: 'https://example.org/notice' }

const notice = (id: string, kind: SupplyNotice['kind'], startsAt: string, endsAt: string, localities = ['wakad']): SupplyNotice => ({
  id, localities, authority: 'PCMC', kind, startsAt, endsAt,
  title: words(id, id), summary: words('summary', 'सारांश'), source,
})

const schedule: SupplySchedule = {
  localityId: 'wakad', slots: [{ start: '06:00', end: '08:00' }],
  frequency: words('Daily', 'दररोज'), source, checkedOn: '2026-12-04',
}

const NOW = new Date('2026-12-05T04:30:00Z')

describe('supplyStatus', () => {
  it('is unknown without a schedule or notice (the default data)', () => {
    expect(supplyStatus('wakad', NOW)).toEqual({ state: 'unknown', notice: null, schedule: null })
  })

  it('is scheduled when only a published schedule exists', () => {
    expect(supplyStatus('wakad', NOW, { schedules: [schedule], notices: [] })).toEqual({ state: 'scheduled', notice: null, schedule })
  })

  it('prefers an active shutdown over an overlapping reduced-supply notice', () => {
    const reduced = notice('reduced', 'reduced', '2026-12-05T00:00:00Z', '2026-12-06T00:00:00Z')
    const shutdown = notice('shutdown', 'shutdown', '2026-12-05T02:00:00Z', '2026-12-05T12:00:00Z')
    const status = supplyStatus('wakad', NOW, { schedules: [schedule], notices: [reduced, shutdown] })
    expect(status.state).toBe('shutdown')
    expect(status.notice?.id).toBe('shutdown')
    expect(status.schedule).toBe(schedule)
  })

  it('reports reduced supply when that is the only active notice', () => {
    const reduced = notice('reduced', 'reduced', '2026-12-05T00:00:00Z', '2026-12-06T00:00:00Z')
    expect(supplyStatus('wakad', NOW, { schedules: [], notices: [reduced] }).state).toBe('reduced')
  })

  it('flags disruptions starting within 72 hours, not later ones', () => {
    const soon = notice('soon', 'shutdown', '2026-12-08T04:30:00Z', '2026-12-08T12:00:00Z')
    const later = notice('later', 'shutdown', '2026-12-08T04:31:00Z', '2026-12-08T12:00:00Z')
    expect(supplyStatus('wakad', NOW, { schedules: [], notices: [soon] }).state).toBe('upcoming')
    expect(supplyStatus('wakad', NOW, { schedules: [], notices: [later] }).state).toBe('unknown')
  })

  it('ignores restored, expired and other-locality notices', () => {
    const restored = notice('restored', 'restored', '2026-12-05T00:00:00Z', '2026-12-06T00:00:00Z')
    const expired = notice('expired', 'shutdown', '2026-12-04T00:00:00Z', '2026-12-05T04:30:00Z')
    const elsewhere = notice('elsewhere', 'shutdown', '2026-12-05T00:00:00Z', '2026-12-06T00:00:00Z', ['ravet'])
    expect(supplyStatus('wakad', NOW, { schedules: [schedule], notices: [restored, expired, elsewhere] }).state).toBe('scheduled')
  })
})

describe('noticesFor', () => {
  it('lists current and future notices for any locality, soonest first', () => {
    const items = [
      notice('b', 'shutdown', '2026-12-07T00:00:00Z', '2026-12-07T06:00:00Z', ['ravet']),
      notice('a', 'restored', '2026-12-05T00:00:00Z', '2026-12-05T06:00:00Z'),
      notice('c', 'reduced', '2026-12-07T00:00:00Z', '2026-12-07T06:00:00Z', ['chikhali']),
      notice('old', 'shutdown', '2026-12-01T00:00:00Z', '2026-12-02T00:00:00Z'),
    ]
    expect(noticesFor(['wakad', 'ravet'], NOW, items).map(({ id }) => id)).toEqual(['a', 'b'])
    expect(noticesFor(['wakad'], NOW)).toEqual([])
  })
})

describe('formatNoticeTime', () => {
  it('formats in Pune time for both languages', () => {
    expect(formatNoticeTime('2026-12-05T04:30:00Z', 'en')).toMatch(/10:00/)
    expect(formatNoticeTime('2026-12-05T04:30:00Z', 'mr')).toBeTruthy()
  })
})
