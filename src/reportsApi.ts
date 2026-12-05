import type { IssueType, Language } from './data'

export const API_BASE = '/api/v1/jalsetu'

export interface StatusMessage {
  status: 'Success' | 'Informational' | 'Critical'
  code: string
  text: string | null
  description: string | null
  userAction: string | null
  recoveryURL: string | null
}

export interface ReportSummary {
  reportSummaryId: string
  localityId: string
  date: string
  issueType: IssueType
  reportCount: number
  lastReportedDate: string | null
}

export class ApiError extends Error {
  readonly envelope: StatusMessage | null
  constructor(envelope: StatusMessage | null) {
    super(envelope?.text ?? 'Request failed')
    this.envelope = envelope
  }
}

const istDay = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' })

/** Today's date in Pune as YYYY-MM-DD, matching the server's report day. */
export function istDate(date = new Date()) {
  const parts = Object.fromEntries(istDay.formatToParts(date).map(({ type, value }) => [type, value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

async function readEnvelope(response: Response): Promise<StatusMessage | null> {
  try {
    return await response.json() as StatusMessage
  } catch {
    return null
  }
}

export async function fetchSummaries(localityId: string, date: string, language: Language, signal?: AbortSignal) {
  const query = new URLSearchParams({ localityId, date, limit: '100' })
  const response = await fetch(`${API_BASE}/reportSummaries?${query}`, { headers: { 'Accept-Language': language }, signal })
  if (!response.ok) throw new ApiError(await readEnvelope(response))
  const body = await response.json() as { data: ReportSummary[] }
  return body.data
}

export async function submitReport(localityId: string, issueType: IssueType, language: Language) {
  const response = await fetch(`${API_BASE}/localities/${encodeURIComponent(localityId)}/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept-Language': language },
    body: JSON.stringify({ issueType }),
  })
  const envelope = await readEnvelope(response)
  if (!response.ok) throw new ApiError(envelope)
  return envelope
}

const reportedKey = (localityId: string, date: string) => `jalsetu:report:${localityId}:${date}`

export function hasReported(localityId: string, date: string, storage: Pick<Storage, 'getItem'> = localStorage) {
  try {
    return storage.getItem(reportedKey(localityId, date)) !== null
  } catch {
    return false
  }
}

export function markReported(localityId: string, date: string, issueType: IssueType, storage: Pick<Storage, 'setItem'> = localStorage) {
  try {
    storage.setItem(reportedKey(localityId, date), issueType)
  } catch {
    // Storage can be unavailable in private browsing; the server-side rate limit still applies.
  }
}
