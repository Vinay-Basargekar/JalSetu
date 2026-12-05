/** Normalizes a stored summary so every attribute is present, using null for empty values. */
export const toSummary = (raw) => ({
  reportSummaryId: raw.reportSummaryId,
  localityId: raw.localityId ?? null,
  date: raw.date ?? null,
  issueType: raw.issueType ?? null,
  reportCount: raw.reportCount ?? 0,
  lastReportedDate: raw.lastReportedDate ?? null,
})

function compare(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), 'en')
}

/** Applies case-insensitive search and deterministic sorting (unique ID is always the last key). */
export function querySummaries(items, { contains, sort }) {
  const matched = contains ? items.filter((item) => item.localityId?.toLowerCase().includes(contains)) : items
  const keys = [...sort, { key: 'reportSummaryId', direction: 'asc' }]
  return [...matched].sort((a, b) => {
    for (const { key, direction } of keys) {
      const left = a[key], right = b[key]
      if (left === right) continue
      if (left == null) return 1
      if (right == null) return -1
      const result = compare(left, right)
      if (result) return direction === 'desc' ? -result : result
    }
    return 0
  })
}
