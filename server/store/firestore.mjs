import { FieldValue, Firestore } from '@google-cloud/firestore'

/**
 * Firestore datastore.
 * - reports/{autoId}: one anonymous report (no personal data).
 * - reportSummaries/{localityId}_{date}_{issueType}: per-day counter, updated in the same batch.
 * - messages/{code}_{locale}: localized envelope text.
 */
export function createFirestoreStore(db = new Firestore()) {
  return {
    async addReport({ localityId, issueType, date, reportedAt }) {
      const report = db.collection('reports').doc()
      const summary = db.collection('reportSummaries').doc(`${localityId}_${date}_${issueType}`)
      const batch = db.batch()
      batch.set(report, { localityId, issueType, reportedDate: date, createdDate: reportedAt })
      batch.set(summary, {
        localityId, date, issueType,
        reportCount: FieldValue.increment(1),
        lastReportedDate: reportedAt,
      }, { merge: true })
      await batch.commit()
      return { reportId: report.id }
    },

    async listSummaries(filters) {
      let query = db.collection('reportSummaries')
      for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined) query = query.where(key, '==', value)
      }
      const snapshot = await query.get()
      return snapshot.docs.map((doc) => ({ reportSummaryId: doc.id, ...doc.data() }))
    },

    async getMessage(code, locale) {
      const doc = await db.collection('messages').doc(`${code}_${locale}`).get()
      return doc.exists ? doc.data() : null
    },
  }
}
