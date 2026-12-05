import { ArrowDownRight, CalendarDays, FileText, MapPin } from 'lucide-react'
import type { Language, WaterWork } from './data'
import { ExternalLink } from './ExternalLink'
import { TenderBreakdown, formatAmount } from './TenderBreakdown'

const copy = {
  en: {
    summary: 'Published values', featured: 'Featured record', order: 'Work order issued', tender: 'Tender published',
    amount: 'Published tender amount', estimate: 'Tender estimate', date: 'Record date', reference: 'Reference',
    details: 'View record below', note: 'Published figures describe procurement records. Actual payments are unverified.',
  },
  mr: {
    summary: 'प्रसिद्ध रकमा', featured: 'प्रमुख नोंद', order: 'कार्यादेश जारी', tender: 'निविदा प्रसिद्ध',
    amount: 'प्रसिद्ध निविदा रक्कम', estimate: 'निविदेचा अंदाज', date: 'नोंदीची तारीख', reference: 'संदर्भ',
    details: 'खालील नोंद पाहा', note: 'दाखवलेल्या रकमा खरेदी प्रक्रियेतील नोंदींच्या आहेत. प्रत्यक्ष देयके पडताळलेली नाहीत.',
  },
}
function formatDate(date: string, language: Language) {
  return new Intl.DateTimeFormat(language === 'en' ? 'en-IN' : 'mr-IN', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date))
}
export function WorksShowcase({ works, language }: { works: WaterWork[]; language: Language }) {
  if (!works.length) return null
  const t = copy[language]
  const featured = works.find(work => work.stage === 'tender') ?? works[0]
  return <div className="works-showcase">
    <div className="works-value-panel">
      <h3><FileText size={20} aria-hidden="true" />{t.summary}</h3>
      <TenderBreakdown works={works} language={language} />
      <p className="works-value-note">{t.note}</p>
    </div>
    <article className="featured-work">
      <div className="featured-top"><h3><FileText size={20} aria-hidden="true" />{t.featured}</h3>
        <span className="featured-status">{featured.stage === 'tender' ? t.tender : t.order}</span></div>
      <h4>{featured.title[language]}</h4>
      <p className="featured-location"><MapPin size={17} aria-hidden="true" />{featured.scope[language]}</p>
      <div className="featured-facts">
        <div><span>{featured.amount?.kind === 'estimate' ? t.estimate : t.amount}</span>
          <strong>{featured.amount ? formatAmount(featured.amount.rupees, language) : '—'}</strong></div>
        <div>{featured.date ? <><CalendarDays size={18} aria-hidden="true" /><span>{t.date}</span><strong>{formatDate(featured.date, language)}</strong></>
          : <><span>{t.reference}</span><strong>{featured.reference}</strong></>}</div>
      </div>
      <div className="featured-links"><a href={'#' + featured.id}>{t.details}<ArrowDownRight size={16} aria-hidden="true" /></a>
        <ExternalLink source={featured.source}>{language === 'en' ? 'Official record' : 'मूळ नोंद'}</ExternalLink></div>
    </article>
  </div>
}
