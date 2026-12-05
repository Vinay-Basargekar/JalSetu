import { Router } from 'express'
import { paginated, sendStatus } from '../lib/envelope.mjs'
import { LOCALITY_IDS } from '../lib/localities.mjs'
import { querySummaries, toSummary } from '../lib/summaries.mjs'
import { isoUtc, istDate } from '../lib/time.mjs'
import { LOCALITY_ID_PATTERN, parseReportBody, parseSummaryQuery } from '../lib/validate.mjs'

export function reportsRouter({ store, catalog, now, allowReport }) {
  const router = Router()

  // Classification: Public. Residents submit one anonymous water-issue report for today.
  router.post('/localities/:localityId/reports', async (request, response) => {
    const { locale } = response.locals
    if (!allowReport(request.ip)) return sendStatus(response, catalog, 'REQ403', locale)
    const { localityId } = request.params
    if (!LOCALITY_ID_PATTERN.test(localityId)) return sendStatus(response, catalog, 'REQ400', locale, { field: 'localityId' })
    if (!LOCALITY_IDS.includes(localityId)) {
      return sendStatus(response, catalog, 'REQ404', locale, { path: `${request.baseUrl}/localities/${localityId}` })
    }
    const { issueType } = parseReportBody(request.body)
    const at = now()
    await store.addReport({ localityId, issueType, date: istDate(at), reportedAt: isoUtc(at) })
    return sendStatus(response, catalog, 'REQ201', locale)
  })

  // Classification: Public. Aggregated report counts per locality, day and issue type.
  router.get('/reportSummaries', async (request, response) => {
    const query = parseSummaryQuery(request.query)
    const stored = await store.listSummaries(query.filters)
    const items = querySummaries(stored.map(toSummary), query)
    if (response.headersSent) return
    response.json(paginated(items, {
      offset: query.offset, limit: query.limit, basePath: request.baseUrl + request.path, query: request.query,
    }))
  })

  return router
}
