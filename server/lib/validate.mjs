export const ISSUE_TYPES = ['noWater', 'lowPressure', 'dirtyWater', 'pipelineLeak']
export const SORT_KEYS = ['reportCount', 'date', 'localityId', 'issueType', 'lastReportedDate']
export const LOCALITY_ID_PATTERN = /^[a-z0-9-]{1,40}$/

// Allowlist for every query parameter accepted by GET /reportSummaries.
const SUMMARY_QUERY = {
  localityId: LOCALITY_ID_PATTERN,
  localityId_contains: /^[A-Za-z0-9 -]{1,40}$/,
  date: /^\d{4}-\d{2}-\d{2}$/,
  issueType: /^[A-Za-z]{1,20}$/,
  offset: /^\d{1,6}$/,
  limit: /^\d{1,3}$/,
  sort: /^[A-Za-z]{1,30}(:(asc|desc))?(,[A-Za-z]{1,30}(:(asc|desc))?){0,5}$/,
}

export class ValidationError extends Error {
  constructor(field) {
    const safe = String(field).replace(/[^A-Za-z0-9_]/g, '').slice(0, 40) || 'query'
    super(`Invalid ${safe}`)
    this.field = safe
  }
}

export function isValidDate(value) {
  if (!SUMMARY_QUERY.date.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value)
}

export function parseSort(value) {
  if (value === undefined) return []
  return value.split(',').map((entry) => {
    const [key, direction = 'asc'] = entry.split(':')
    if (!SORT_KEYS.includes(key)) throw new ValidationError('sort')
    return { key, direction }
  })
}

export function parseSummaryQuery(query) {
  for (const [key, value] of Object.entries(query)) {
    if (!Object.hasOwn(SUMMARY_QUERY, key)) throw new ValidationError(key)
    if (typeof value !== 'string' || !SUMMARY_QUERY[key].test(value)) throw new ValidationError(key)
  }
  const offset = query.offset === undefined ? 0 : Number(query.offset)
  const limit = query.limit === undefined ? 10 : Number(query.limit)
  if (limit < 1 || limit > 100) throw new ValidationError('limit')
  if (query.date !== undefined && !isValidDate(query.date)) throw new ValidationError('date')
  if (query.issueType !== undefined && !ISSUE_TYPES.includes(query.issueType)) throw new ValidationError('issueType')
  return {
    offset,
    limit,
    sort: parseSort(query.sort),
    filters: { localityId: query.localityId, date: query.date, issueType: query.issueType },
    contains: query.localityId_contains?.toLowerCase(),
  }
}

export function parseReportBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ValidationError('body')
  if (Object.keys(body).some((key) => key !== 'issueType')) throw new ValidationError('body')
  if (typeof body.issueType !== 'string' || !ISSUE_TYPES.includes(body.issueType)) throw new ValidationError('issueType')
  return { issueType: body.issueType }
}
