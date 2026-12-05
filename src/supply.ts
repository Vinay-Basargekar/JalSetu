import type { Authority, Language, Localized, Source } from './data'

export interface SupplySlot {
  start: string // HH:mm, Pune time
  end: string
}

export interface SupplySchedule {
  localityId: string
  slots: SupplySlot[]
  frequency: Localized
  source: Source
  checkedOn: string
}

export interface SupplyNotice {
  id: string
  localities: string[]
  authority: Authority
  kind: 'shutdown' | 'reduced' | 'restored'
  startsAt: string // ISO 8601 UTC
  endsAt: string
  title: Localized
  summary: Localized
  source: Source
}

// Add only schedules and notices published by PMC, PCMC or another official source, with a link.
// A locality with no record shows "not verified" instead of guessed timings.
export const schedules: SupplySchedule[] = []
export const notices: SupplyNotice[] = []

export type SupplyState = 'shutdown' | 'reduced' | 'upcoming' | 'scheduled' | 'unknown'

export interface SupplyStatus {
  state: SupplyState
  notice: SupplyNotice | null
  schedule: SupplySchedule | null
}

const UPCOMING_WINDOW_MS = 72 * 60 * 60 * 1000
const disrupts = (notice: SupplyNotice) => notice.kind !== 'restored'

/** Current and future notices for any of the localities, soonest first. */
export function noticesFor(localityIds: Iterable<string>, now: Date, all: SupplyNotice[] = notices) {
  const ids = new Set(localityIds)
  return all
    .filter((notice) => Date.parse(notice.endsAt) > now.getTime() && notice.localities.some((id) => ids.has(id)))
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt) || a.id.localeCompare(b.id))
}

export function supplyStatus(
  localityId: string,
  now: Date,
  data: { schedules: SupplySchedule[]; notices: SupplyNotice[] } = { schedules, notices },
): SupplyStatus {
  const time = now.getTime()
  const schedule = data.schedules.find((item) => item.localityId === localityId) ?? null
  const relevant = noticesFor([localityId], now, data.notices).filter(disrupts)
  const active = relevant.filter((notice) => Date.parse(notice.startsAt) <= time)
  const activeShutdown = active.find((notice) => notice.kind === 'shutdown')
  if (activeShutdown) return { state: 'shutdown', notice: activeShutdown, schedule }
  if (active.length) return { state: 'reduced', notice: active[0], schedule }
  const upcoming = relevant.find((notice) => Date.parse(notice.startsAt) - time <= UPCOMING_WINDOW_MS)
  if (upcoming) return { state: 'upcoming', notice: upcoming, schedule }
  return { state: schedule ? 'scheduled' : 'unknown', notice: null, schedule }
}

const noticeTime = {
  en: new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }),
  mr: new Intl.DateTimeFormat('mr-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' }),
}

export const formatNoticeTime = (iso: string, language: Language) => noticeTime[language].format(new Date(iso))
