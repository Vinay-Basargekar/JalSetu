import { Droplet, Info, Waves } from 'lucide-react'
import { authorities, checkedOn, directory } from './data'
import type { Authority, Language } from './data'
import { ExternalLink } from './ExternalLink'

const reservoirs = [
  { name: 'Khadakwasla', percent: 58.2, stored: 1148, capacity: 1974 },
  { name: 'Panshet', percent: 65.9, stored: 7018, capacity: 10651 },
  { name: 'Warasgaon', percent: 78.5, stored: 10061, capacity: 12825 },
  { name: 'Temghar', percent: 58.3, stored: 2161, capacity: 3708 },
  { name: 'Bhama Askhed', percent: 76.0, stored: 5825, capacity: 7667 },
  { name: 'Pawana', percent: 80.2, stored: 6824, capacity: 8510 },
]
const readingsSource = { label: 'Neer Vazhvu Pune reservoir dashboard', url: 'https://www.neervazhvu.org/pune' }
const pmcWaterDepartment = { label: 'PMC Water Supply Department', url: 'https://www.pmc.gov.in/en/d/water' }
const bulletinSource = { label: 'Maharashtra Water Resources Department daily storage', url: 'https://wrd.maharashtra.gov.in/Site/ViewPDFList?doctype=BTOLaLNhA0/q1GTf08fcNQN43JuJzENBtWSJwpAPMdgCPB0nLNI/L7AcnDUxfgYUyBtUXiLMcs6zX9kgTMjLefMEy4jeFOsSz4OAJEBdDWI=' }
const pmcEnvironmentReport = { label: 'PMC Draft Environment Status Report 2025–26', url: 'https://webadmin.pmc.gov.in/sites/default/files/2026-08/PMC%20Draft%20ESR%202025-26_compressed.pdf' }
const copy = {
  en: {
    supply: 'Water supply information', noNotice: 'No verified local disruption notice is indexed.',
    noSchedule: 'No locality-specific supply schedule is available in this collection.',
    unknown: 'Current water availability is unknown. Check the municipality or contact its water department.',
    checked: 'Indexed source snapshot', announcements: 'Check the official water department',
    resources: 'Regional water resources', regional: 'Regional context · not a reading for your neighbourhood',
    readings: 'Reservoir storage', date: 'Snapshot: 3 Dec 2026', capacity: 'mcft stored of',
    history: 'View historical comparison', bulletin: 'Official daily bulletin',
    treatment: 'Pune city treatment capacity', plants: '18 fresh-water treatment plants', reportPeriod: 'PMC report · 2025–26',
    note: 'These readings come from Neer Vazhvu’s WRD-based dashboard. Reservoir storage does not establish local supply or pressure.',
    chooseArea: 'Choose a locality to find the responsible municipality and water contact.',
  },
  mr: {
    supply: 'पाणीपुरवठ्याची माहिती', noNotice: 'पडताळलेली स्थानिक पाणीबंदीची सूचना या संग्रहात नाही.',
    noSchedule: 'या संग्रहात परिसराचे पाणीपुरवठ्याचे वेळापत्रक उपलब्ध नाही.',
    unknown: 'सध्याचा पाणीपुरवठा अज्ञात आहे. महापालिकेची सूचना तपासा किंवा पाणीपुरवठा विभागाशी संपर्क करा.',
    checked: 'नोंदवलेल्या स्रोताची तारीख', announcements: 'अधिकृत पाणीपुरवठा विभाग पाहा',
    resources: 'प्रादेशिक जलस्रोत', regional: 'प्रादेशिक संदर्भ · तुमच्या परिसरातील पुरवठ्याची नोंद नाही',
    readings: 'जलाशयांतील पाणीसाठा', date: 'नोंद: ३ डिसेंबर २०२६', capacity: 'दशलक्ष घनफूट साठा / क्षमता',
    history: 'ऐतिहासिक तुलना पाहा', bulletin: 'अधिकृत दैनिक अहवाल',
    treatment: 'पुणे शहराची जलशुद्धीकरण क्षमता', plants: '१८ जलशुद्धीकरण केंद्रे', reportPeriod: 'PMC अहवाल · २०२५–२६',
    note: 'ही आकडेवारी जलसंपदा विभागावर आधारित Neer Vazhvu डॅशबोर्डवरून आहे. जलाशयातील साठा स्थानिक पुरवठा किंवा दाब दर्शवत नाही.',
    chooseArea: 'संबंधित महापालिका आणि पाणीपुरवठा संपर्क शोधण्यासाठी परिसर निवडा.',
  },
}
export function WaterSupply({ authority, language }: { authority?: Authority; language: Language }) {
  const t = copy[language]
  const municipal = authority ? authorities[authority] : undefined
  return <section className="content-card water-supply-card" aria-labelledby="supply-heading">
    <div className="section-heading"><h2 id="supply-heading"><Droplet size={22} aria-hidden="true" />{t.supply}</h2></div>
    <div className="supply-state"><span className="section-icon" aria-hidden="true"><Info size={21} /></span>
      <div><strong>{t.noNotice}</strong><p>{t.noSchedule}</p><p>{t.unknown}</p></div>
    </div>
    <div className="context-meta"><span>{t.checked}: <time dateTime={checkedOn}>{new Intl.DateTimeFormat(language === 'mr' ? 'mr-IN' : 'en-IN', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(checkedOn))}</time></span>
      {municipal ? <><ExternalLink source={authority === 'PCMC' ? directory : pmcWaterDepartment}>{t.announcements}</ExternalLink>
      <a href={'tel:' + municipal.helpline}>{municipal.helpName} · {municipal.helpline}</a></> : <span>{t.chooseArea}</span>}</div>
  </section>
}
export function WaterResources({ language }: { language: Language }) {
  const t = copy[language]
  const format = new Intl.NumberFormat(language === 'mr' ? 'mr-IN' : 'en-IN')
  return <section className="content-card water-resources-card" aria-labelledby="resources-heading">
    <div className="section-heading"><div><h2 id="resources-heading"><Waves size={22} aria-hidden="true" />{t.resources}</h2><p className="resource-scope">{t.regional}</p></div></div>
    <div className="resource-intro"><strong>{t.readings}</strong><span>{t.date}</span></div>
    <div className="reservoir-grid">{reservoirs.map(item => <article className="reservoir" key={item.name}>
      <div className="reservoir-heading"><h3>{item.name}</h3><strong>{format.format(item.percent)}%</strong></div>
      <div className="reservoir-track" role="img" aria-label={`${item.name}: ${item.percent}%`}><span style={{ width: `${item.percent}%` }} /></div>
      <p>{format.format(item.stored)} / {format.format(item.capacity)} {language === 'en' ? 'mcft' : t.capacity}</p>
    </article>)}</div>
    <p className="resource-note">{t.note}</p>
    <div className="resource-links"><ExternalLink source={readingsSource}>{t.history}</ExternalLink><ExternalLink source={bulletinSource}>{t.bulletin}</ExternalLink></div>
    <div className="treatment-context"><div><span>{t.reportPeriod}</span><h3>{t.treatment}</h3><strong>1,854 MLD</strong><p>{t.plants}</p></div><ExternalLink source={pmcEnvironmentReport}>{pmcEnvironmentReport.label}</ExternalLink></div>
  </section>
}
