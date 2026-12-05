import { randomUUID } from 'node:crypto'
import { seedMessages } from '../messages.seed.mjs'

/** In-memory datastore with the same interface as the Firestore store. Used by tests and `JALSETU_STORE=memory`. */
export function createMemoryStore({ messages = seedMessages } = {}) {
  const reports = new Map()
  const summaries = new Map()

  return {
    async addReport({ localityId, issueType, date, reportedAt }) {
      const reportId = randomUUID()
      reports.set(reportId, { localityId, issueType, reportedDate: date, createdDate: reportedAt })
      const summaryId = `${localityId}_${date}_${issueType}`
      const reportCount = (summaries.get(summaryId)?.reportCount ?? 0) + 1
      summaries.set(summaryId, { localityId, date, issueType, reportCount, lastReportedDate: reportedAt })
      return { reportId }
    },

    async listSummaries(filters) {
      return [...summaries]
        .filter(([, summary]) => Object.entries(filters).every(([key, value]) => value === undefined || summary[key] === value))
        .map(([reportSummaryId, summary]) => ({ reportSummaryId, ...summary }))
    },

    async getMessage(code, locale) {
      return messages[`${code}_${locale}`] ?? null
    },
  }
}
