import { ArrowRight, Droplet, MapPin, Phone } from 'lucide-react'
import { authorities, checkedOn, directory } from './data'
import type { Authority, Language, Locality } from './data'
import { ExternalLink } from './ExternalLink'

const pmcWaterDepartment = { label: 'PMC Water Supply Department', url: 'https://www.pmc.gov.in/en/d/water' }

const copy = {
  en: {
    eyebrow: 'Your area at a glance', status: 'No verified local notice or supply schedule is indexed. Current water availability is unknown.',
    contact: 'Primary water contact', helpline: 'Municipal help channel', choose: 'Choose a locality on the map to see its water contact.',
    complaint: 'File an official complaint', map: 'Explore the map', checked: 'Sources checked',
  },
  mr: {
    eyebrow: 'तुमच्या परिसराचा आढावा', status: 'या संग्रहात स्थानिक सूचना किंवा पुरवठ्याचे वेळापत्रक पडताळलेले नाही. सध्याचा पाणीपुरवठा अज्ञात आहे.',
    contact: 'मुख्य पाणीपुरवठा संपर्क', helpline: 'महापालिका मदत केंद्र', choose: 'पाणीपुरवठा संपर्क पाहण्यासाठी नकाशावर परिसर निवडा.',
    complaint: 'अधिकृत तक्रार नोंदवा', map: 'नकाशा पाहा', checked: 'स्रोत तपासले',
  },
}

export function ClassicBrief({ name, authority, locality, language }: {
  name: string
  authority?: Authority
  locality?: Locality
  language: Language
}) {
  const t = copy[language]
  const municipal = authority ? authorities[authority] : undefined
  const person = locality?.engineer
  const contactName = person?.name[language] ?? municipal?.helpName
  const contactPhone = person?.phone ?? municipal?.helpline
  const complaint = municipal?.onlineChannels[0]?.url ?? municipal?.digitalChannel

  return <section className="classic-brief content-card" aria-labelledby="classic-brief-heading">
    <div className="classic-brief-main">
      <p className="classic-brief-eyebrow"><MapPin size={16} aria-hidden="true" />{t.eyebrow}</p>
      <h2 id="classic-brief-heading">{name}</h2>
      {municipal && <p className="classic-brief-authority">{municipal.name[language]}</p>}
      <p className="classic-brief-status"><Droplet size={19} aria-hidden="true" />{t.status}</p>
      <div className="classic-brief-meta">
        <span>{t.checked}: <time dateTime={checkedOn}>{new Intl.DateTimeFormat(language === 'mr' ? 'mr-IN' : 'en-IN', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(checkedOn))}</time></span>
        {authority && <ExternalLink source={authority === 'PCMC' ? directory : pmcWaterDepartment}>{language === 'en' ? 'Official water source' : 'अधिकृत पाणीपुरवठा स्रोत'}</ExternalLink>}
      </div>
    </div>
    <div className="classic-brief-actions">
      {contactName && contactPhone ? <div className="classic-brief-contact">
        <span>{person ? t.contact : t.helpline}</span>
        <strong>{contactName}</strong>
        <a href={'tel:' + contactPhone}><Phone size={16} aria-hidden="true" />{contactPhone}</a>
      </div> : <p>{t.choose}</p>}
      <div className="classic-brief-links">
        {complaint && <a className="button primary" href={complaint} target="_blank" rel="noopener noreferrer">{t.complaint}<ArrowRight size={17} aria-hidden="true" /></a>}
        <a className="classic-map-link" href="#map-heading">{t.map}<ArrowRight size={16} aria-hidden="true" /></a>
      </div>
    </div>
  </section>
}
