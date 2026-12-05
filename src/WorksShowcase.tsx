import { Droplet } from 'lucide-react'
import type { Language, WaterWork } from './data'
import { formatAmount } from './TenderBreakdown'

const copy = {
  en: {
    tender: 'Published tender amount', tenders: 'Total published tender amounts',
    estimate: 'Published estimate', estimates: 'Total published estimates',
    one: '1 indexed record', many: (count: number) => `${count} indexed records`,
    note: 'This is a published procurement value, not a verified payment.',
  },
  mr: {
    tender: 'प्रसिद्ध निविदा रक्कम', tenders: 'प्रसिद्ध निविदा रकमांची बेरीज',
    estimate: 'प्रसिद्ध अंदाजित रक्कम', estimates: 'प्रसिद्ध अंदाजित रकमांची बेरीज',
    one: '१ नोंद', many: (count: number) => `${count} नोंदी`,
    note: 'ही खरेदी प्रक्रियेतील प्रसिद्ध रक्कम आहे; प्रत्यक्ष देयक पडताळलेले नाही.',
  },
}

export function WorksShowcase({ works, language }: { works: WaterWork[]; language: Language }) {
  const tenderRecords = works.filter(work => work.amount?.kind === 'tenderAmount')
  const records = tenderRecords.length ? tenderRecords : works.filter(work => work.amount?.kind === 'estimate')
  if (!records.length) return null

  const t = copy[language]
  const isTender = tenderRecords.length > 0
  const total = records.reduce((sum, work) => sum + (work.amount?.rupees ?? 0), 0)
  const label = isTender ? (records.length === 1 ? t.tender : t.tenders)
    : (records.length === 1 ? t.estimate : t.estimates)

  return <div className="works-amount-hero">
    <div className="amount-symbol" aria-hidden="true"><Droplet size={28} strokeWidth={1.8} /></div>
    <div className="amount-copy">
      <p className="amount-label">{label}</p>
      <strong className="amount-number">{formatAmount(total, language)}</strong>
      <p className="amount-context">{records.length === 1 ? t.one : t.many(records.length)} · {t.note}</p>
    </div>
  </div>
}
