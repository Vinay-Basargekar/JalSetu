import { ArrowDownRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import type { Language, WaterWork } from './data'

export function formatAmount(rupees: number, language: Language) {
  return new Intl.NumberFormat(language === 'en' ? 'en-IN' : 'mr-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(rupees)
}

const copy = {
  en: { tenderAmount: 'Published tender amounts', estimate: 'Published estimates', share: 'Share of listed value',
    shared: 'A shared work is shown at its full published value.', excluded: 'Records without a published amount are excluded.' },
  mr: { tenderAmount: 'प्रसिद्ध निविदा रकमा', estimate: 'प्रसिद्ध अंदाजित रकमा', share: 'नोंदवलेल्या रकमेतील वाटा',
    shared: 'एकापेक्षा अधिक परिसरांतील कामाची संपूर्ण प्रसिद्ध रक्कम दाखवली आहे.', excluded: 'ज्या नोंदींची रक्कम उपलब्ध नाही त्या वगळल्या आहेत.' },
}
const tau = 2 * Math.PI
const colors = ['var(--slice-teal)', 'var(--slice-gold)', 'var(--slice-rose)', 'var(--slice-sage)', 'var(--slice-clay)']

function point(angle: number, radius: number, depth = 0) {
  return [110 + radius * Math.cos(angle), 64 + radius * .57 * Math.sin(angle) + depth].join(' ')
}

// Split each arc in two so a single project also draws a complete ring.
function arc(start: number, end: number, radius: number, depth = 0) {
  const curve = 'A ' + radius + ' ' + radius * .57 + ' 0 0 ' + (end > start ? '1 ' : '0 ')
  return curve + point((start + end) / 2, radius, depth) + ' ' + curve + point(end, radius, depth)
}

function wall(start: number, end: number, radius: number) {
  return 'M ' + point(start, radius) + ' ' + arc(start, end, radius) + ' L ' + point(end, radius, 12)
    + ' ' + arc(end, start, radius, 12) + ' Z'
}

type PricedWork = WaterWork & { amount: NonNullable<WaterWork['amount']> }

function makeSlices(records: PricedWork[], total: number) {
  let cumulative = 0
  return records.map((work, index) => {
    const start = cumulative / total * tau
    cumulative += work.amount.rupees
    const end = cumulative / total * tau
    const top = 'M ' + point(start, 96) + ' ' + arc(start, end, 96) + ' L ' + point(end, 53)
      + ' ' + arc(end, start, 53) + ' Z'
    return { work, start, end, top, color: colors[index % colors.length] }
  })
}

export function TenderBreakdown({ works, language }: { works: WaterWork[]; language: Language }) {
  const t = copy[language]
  const priced = works.filter((work): work is PricedWork => work.amount !== undefined)
  const percent = new Intl.NumberFormat(language === 'en' ? 'en-IN' : 'mr-IN', {
    style: 'percent', maximumFractionDigits: 1,
  })
  return (['tenderAmount', 'estimate'] as const).map(kind => {
    const records = priced.filter(work => work.amount.kind === kind)
      .sort((a, b) => b.amount.rupees - a.amount.rupees)
    const total = records.reduce((sum, work) => sum + work.amount.rupees, 0)
    if (total <= 0) return null
    const slices = makeSlices(records, total)
    return <figure className="tender-breakdown" key={kind}>
      <figcaption><h3>{t[kind]}</h3><strong>{formatAmount(total, language)}</strong></figcaption>
      <div className="tender-plot">
        <svg className="tender-ring" viewBox="0 0 220 138" aria-hidden="true" focusable="false">
          {slices.map(({ work, start, end, color }) => {
            const frontEnd = Math.min(end, Math.PI)
            const backStart = Math.max(start, Math.PI)
            return <g key={work.id} style={{ '--slice': color } as CSSProperties}>
              {end > backStart && <path className="ring-inner" d={wall(backStart, end, 53)} />}
              {frontEnd > start && <path className="ring-edge" d={wall(start, frontEnd, 96)} />}
            </g>
          })}
          {slices.map(({ work, top, color }) => <path key={work.id} d={top} fill={color} fillRule="evenodd" />)}
        </svg>
        <div className="tender-legend"><p>{t.share}</p>
          <ul>{slices.map(({ work, color }) => <li key={work.id}>
            <span className="slice-key" style={{ backgroundColor: color }} aria-hidden="true" />
            <a href={'#' + work.id}><span>{work.title[language]} <ArrowDownRight size={13} aria-hidden="true" /></span>
              <small>{formatAmount(work.amount.rupees, language)}</small></a>
            <b>{percent.format(work.amount.rupees / total)}</b>
          </li>)}</ul>
        </div>
      </div>
      {records.some(work => work.localities.length > 1) && <p className="chart-note">{t.shared}</p>}
      {priced.length < works.length && <p className="chart-note">{t.excluded}</p>}
    </figure>
  })
}
