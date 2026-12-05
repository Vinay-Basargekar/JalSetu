import { useEffect, useState } from 'react'
import { ArrowUpRight, Megaphone } from 'lucide-react'
import { issues } from './data'
import type { IssueType, Language, Locality } from './data'
import { ApiError, fetchSummaries, hasReported, istDate, markReported, submitReport } from './reportsApi'
import type { ReportSummary } from './reportsApi'

const copy = {
  en: {
    heading: 'Is your water okay today?',
    intro: 'Tap once if you have a water problem today. Reports are anonymous and show neighbours whether the problem is widespread.',
    notOfficial: 'These reports do not reach the municipality. To get the problem fixed, send an official complaint.',
    complaint: 'Prepare official complaint',
    total: (count: string, area: string) => `${count} ${count === '1' ? 'report' : 'reports'} from ${area} today`,
    none: (area: string) => `No reports from ${area} today.`,
    reported: 'You have reported today. Thank you.',
    loading: 'Loading today’s reports…',
    unavailable: 'Resident reports are unavailable right now.',
  },
  mr: {
    heading: 'आज पाणी व्यवस्थित आले का?',
    intro: 'आज पाण्याची समस्या असल्यास एकदा टॅप करा. नोंदी निनावी असतात आणि समस्या किती व्यापक आहे ते शेजाऱ्यांना कळते.',
    notOfficial: 'या नोंदी महापालिकेपर्यंत पोहोचत नाहीत. समस्या सोडवण्यासाठी अधिकृत तक्रार पाठवा.',
    complaint: 'अधिकृत तक्रार तयार करा',
    total: (count: string, area: string) => `आज ${area} मधून ${count} नोंदी`,
    none: (area: string) => `आज ${area} मधून एकही नोंद नाही.`,
    reported: 'तुम्ही आज नोंद केली आहे. धन्यवाद.',
    loading: 'आजच्या नोंदी लोड होत आहेत…',
    unavailable: 'रहिवाशांच्या नोंदी सध्या उपलब्ध नाहीत.',
  },
}

export function ResidentReports({ locality, language, onComplaint }: {
  locality: Locality
  language: Language
  onComplaint: () => void
}) {
  const t = copy[language]
  const date = istDate()
  const [summaries, setSummaries] = useState<ReportSummary[]>([])
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [refresh, setRefresh] = useState(0)
  const [reported, setReported] = useState(() => hasReported(locality.id, date))
  const [sending, setSending] = useState(false)
  const [status, setStatus] = useState('')
  const numbers = new Intl.NumberFormat(language === 'en' ? 'en-IN' : 'mr-IN')

  useEffect(() => {
    const controller = new AbortController()
    setLoadState('loading')
    fetchSummaries(locality.id, date, 'en', controller.signal)
      .then((data) => { setSummaries(data); setLoadState('ready') })
      .catch(() => { if (!controller.signal.aborted) setLoadState('error') })
    return () => controller.abort()
  }, [locality.id, date, refresh])

  const counts = new Map(summaries.map((item) => [item.issueType, item.reportCount]))
  const total = summaries.reduce((sum, item) => sum + item.reportCount, 0)
  const area = locality.name[language]

  async function report(issueType: IssueType) {
    setSending(true)
    setStatus('')
    try {
      const envelope = await submitReport(locality.id, issueType, language)
      markReported(locality.id, date, issueType)
      setReported(true)
      setStatus(envelope?.text ?? t.reported)
      setRefresh((count) => count + 1)
    } catch (error) {
      const envelope = error instanceof ApiError ? error.envelope : null
      setStatus(envelope?.text ? [envelope.text, envelope.userAction].filter(Boolean).join(' ') : t.unavailable)
    } finally {
      setSending(false)
    }
  }

  return <section className="contact-group resident-reports" aria-labelledby="resident-reports-heading">
    <h3 id="resident-reports-heading"><Megaphone size={18} aria-hidden="true" />{t.heading}</h3>
    <p className="area-context">{t.intro}</p>
    <p className="report-total" aria-live="polite">
      {loadState === 'loading' ? t.loading : loadState === 'error' ? t.unavailable
        : total ? t.total(numbers.format(total), area) : t.none(area)}
    </p>
    <div className="report-buttons">
      {issues.map(({ type, label }) => <button key={type} type="button" className="button soft"
        disabled={reported || sending || loadState === 'error'} onClick={() => report(type)}>
        <span>{label[language]}</span>
        {loadState === 'ready' && <span className="report-count">{numbers.format(counts.get(type) ?? 0)}</span>}
      </button>)}
    </div>
    <p role="status" className="report-status">{status || (reported ? t.reported : '')}</p>
    <p className="area-context">{t.notOfficial}</p>
    <button type="button" className="button secondary contact-draft" onClick={onComplaint}>
      {t.complaint}<ArrowUpRight size={15} aria-hidden="true" />
    </button>
  </section>
}
