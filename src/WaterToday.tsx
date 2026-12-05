import { CalendarClock, Clock, Droplet } from 'lucide-react'
import type { Language } from './data'
import { ExternalLink } from './ExternalLink'
import { formatNoticeTime, noticesFor, supplyStatus } from './supply'
import type { SupplyNotice, SupplyState } from './supply'

const copy = {
  en: {
    heading: 'Water today', timings: 'Supply timings', unknown: 'Water availability has not been verified.',
    noNotice: 'No current official notice on file', notice: 'Official notice', schedule: 'Schedule source',
    areaHeading: 'Official supply notices', until: 'to',
    states: {
      shutdown: 'Supply shut down', reduced: 'Reduced supply', upcoming: 'Disruption planned',
      scheduled: 'Regular schedule', unknown: 'Not verified',
    } satisfies Record<SupplyState, string>,
  },
  mr: {
    heading: 'आजचा पाणीपुरवठा', timings: 'पाणी येण्याची वेळ', unknown: 'पाण्याची उपलब्धता पडताळलेली नाही.',
    noNotice: 'सध्याची अधिकृत सूचना उपलब्ध नाही', notice: 'अधिकृत सूचना', schedule: 'वेळापत्रकाचा स्रोत',
    areaHeading: 'पाणीपुरवठ्याच्या अधिकृत सूचना', until: 'ते',
    states: {
      shutdown: 'पाणीपुरवठा बंद', reduced: 'कमी पाणीपुरवठा', upcoming: 'व्यत्यय नियोजित',
      scheduled: 'नियमित वेळापत्रक', unknown: 'पडताळणी बाकी',
    } satisfies Record<SupplyState, string>,
  },
}

function NoticeItem({ notice, language }: { notice: SupplyNotice; language: Language }) {
  const t = copy[language]
  return <li className="supply-notice">
    <p className="supply-notice-title">{notice.title[language]}</p>
    <p className="supply-notice-time"><CalendarClock size={15} aria-hidden="true" />
      <time dateTime={notice.startsAt}>{formatNoticeTime(notice.startsAt, language)}</time> {t.until}{' '}
      <time dateTime={notice.endsAt}>{formatNoticeTime(notice.endsAt, language)}</time>
    </p>
    <p>{notice.summary[language]}</p>
    <ExternalLink source={notice.source}>{t.notice}</ExternalLink>
  </li>
}

/** Today's supply status for one locality: notices first, then the published schedule. */
export function WaterToday({ localityId, language }: { localityId: string; language: Language }) {
  const t = copy[language]
  const { state, notice, schedule } = supplyStatus(localityId, new Date())

  return <section className="contact-group water-today" aria-labelledby="water-today-heading">
    <div className="water-today-heading">
      <h3 id="water-today-heading"><Droplet size={18} aria-hidden="true" />{t.heading}</h3>
      <span className="supply-pill" data-state={state}>{t.states[state]}</span>
    </div>
    {notice && <ul className="supply-notices"><NoticeItem notice={notice} language={language} /></ul>}
    {schedule ? <div className="supply-schedule">
      <p><Clock size={15} aria-hidden="true" />{t.timings}: {schedule.slots.map((slot) => `${slot.start}–${slot.end}`).join(', ')} · {schedule.frequency[language]}</p>
      <ExternalLink source={schedule.source}>{t.schedule}</ExternalLink>
    </div> : <p className="area-context">{t.unknown}</p>}
    {!notice && <p className="area-context">{t.noNotice}</p>}
  </section>
}

/** Current and upcoming official notices for every locality in a ward or PIN. */
export function AreaNotices({ localityIds, language }: { localityIds: string[]; language: Language }) {
  const t = copy[language]
  const items = noticesFor(localityIds, new Date())
  return <section className="ward-coverage" aria-labelledby="area-notices-heading">
    <h3 id="area-notices-heading">{t.areaHeading}</h3>
    {items.length ? <ul className="supply-notices">
      {items.map((notice) => <NoticeItem key={notice.id} notice={notice} language={language} />)}
    </ul> : <p className="area-context">{t.noNotice}</p>}
  </section>
}
