const istDay = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
})

/** Calendar day in Pune (Asia/Kolkata) as YYYY-MM-DD. */
export function istDate(date) {
  const parts = Object.fromEntries(istDay.formatToParts(date).map(({ type, value }) => [type, value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

/** ISO 8601 UTC timestamp without milliseconds, e.g. 2025-11-10T09:21:00Z. */
export const isoUtc = (date) => date.toISOString().replace(/\.\d{3}Z$/, 'Z')
