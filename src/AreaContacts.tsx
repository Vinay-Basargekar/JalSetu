import { ArrowUpRight, Building2, Droplet, Mail, Phone, UserRound, UsersRound } from 'lucide-react'
import { contactProfile } from './contactDirectory'
import { ExternalLink } from './ExternalLink'
import { authorities, directory } from './data'
import type { Language, Locality } from './data'

const copy = {
  en: {
    heading: 'Contacts', intro: 'Get in touch with the right people for water-related issues.',
    water: 'Local water contacts', junior: 'Junior Engineer · Water Supply',
    ward: 'Municipal ward office', officer: 'Listed ward office officer', helpline: 'Municipal helpline',
    escalation: 'Water supply escalation', escalationHint: 'Who to call if the issue continues',
    office: 'Regional office', complaint: 'Official complaint channels', draft: 'Prepare a complaint',
    call: 'Call', officeSource: 'Official office directory', waterSource: 'PCMC water directory',
    channelsSource: 'Official contact information',
  },
  mr: {
    heading: 'संपर्क', intro: 'पाणीपुरवठ्याच्या समस्यांसाठी योग्य व्यक्तीशी संपर्क साधा.',
    water: 'स्थानिक पाणीपुरवठा संपर्क', junior: 'कनिष्ठ अभियंता · पाणीपुरवठा',
    ward: 'महापालिका क्षेत्रीय कार्यालय', officer: 'निर्देशिकेत नमूद क्षेत्रीय अधिकारी', helpline: 'महापालिका हेल्पलाइन',
    escalation: 'पाणीपुरवठ्यासाठी वरिष्ठ अधिकारी', escalationHint: 'समस्या कायम राहिल्यास कोणाशी संपर्क साधावा',
    office: 'क्षेत्रीय कार्यालय', complaint: 'तक्रारीसाठी अधिकृत संपर्क', draft: 'तक्रारीचा मसुदा',
    call: 'फोन करा', officeSource: 'कार्यालयाची अधिकृत निर्देशिका', waterSource: 'PCMC पाणीपुरवठा संपर्क',
    channelsSource: 'अधिकृत संपर्क माहिती',
  },
}

interface ContactProps {
  locality: Locality
  language: Language
}

interface Contact {
  name: string
  phone: string
  role: string
  coverage?: string
}

function ContactRow({ name, phone, role, coverage, language }: Contact & { language: Language }) {
  return <div className="contact-row">
    <span className="contact-icon" aria-hidden="true"><UserRound size={21} /></span>
    <div>
      <p className="contact-name">{name}</p>
      <p>{role}</p>
      {coverage && <p className="contact-coverage">{coverage}</p>}
    </div>
    <a className="button soft contact-number" href={'tel:' + phone}>
      <Phone size={16} aria-hidden="true" />
      <span className="sr-only">{copy[language].call} {name} </span>{phone}
    </a>
  </div>
}

export function PrimaryContact({ locality, language }: ContactProps) {
  const t = copy[language]
  const { engineer, otherEngineers } = locality
  const office = contactProfile(locality)?.office
  const authority = authorities[locality.authority]
  const contacts = engineer ? [engineer, ...(otherEngineers ?? [])] : []

  if (!contacts.length) {
    return <ContactRow
      name={office?.name[language] ?? authority.helpName}
      phone={office?.phone ?? authority.helpline}
      role={office ? t.ward : t.helpline}
      language={language}
    />
  }

  return <div className="contact-people">
    {contacts.map((person) => <ContactRow key={person.phone} name={person.name[language]} phone={person.phone}
      role={person.role?.[language] ?? t.junior} coverage={person.coverage?.[language]} language={language} />)}
  </div>
}

export function AreaContacts({ locality, language, onComplaint }: ContactProps & { onComplaint: () => void }) {
  const t = copy[language]
  const authority = authorities[locality.authority]
  const { office, escalation } = contactProfile(locality) ?? {}
  const officer = office?.officer
  const officeInfo = office && <>
    <p className="office-address">{office.address[language]}</p>
    <a href={'mailto:' + office.email} className="text-link office-email">
      <Mail size={16} aria-hidden="true" />{office.email}
    </a>
    {officer && <ContactRow name={officer.name[language]} phone={officer.phone} role={t.officer} language={language} />}
    <ExternalLink source={office.source}>{t.officeSource}</ExternalLink>
  </>

  return <div className="contact-directory">
    <div className="contacts-heading">
      <span className="contact-icon" aria-hidden="true"><UsersRound size={22} /></span>
      <div><h3>{t.heading}</h3><p>{t.intro}</p></div>
    </div>
    <section className="contact-group primary-contact">
      <h3><Droplet size={18} aria-hidden="true" />{locality.engineer ? t.water : office ? t.ward : t.helpline}</h3>
      <PrimaryContact locality={locality} language={language} />
      {locality.engineer && <ExternalLink source={directory}>{t.waterSource}</ExternalLink>}
      {!locality.engineer && officeInfo}
      <button type="button" className="button secondary contact-draft" onClick={onComplaint}>{t.draft}<ArrowUpRight size={15} aria-hidden="true" /></button>
    </section>


    {!!escalation?.length && <section className="contact-group escalation-group">
      <h3><UsersRound size={18} aria-hidden="true" />{t.escalation}</h3>
      <div>
        <div className="contact-people">
          {escalation.map((person) => <ContactRow key={person.phone} name={person.name[language]} phone={person.phone}
            role={person.role?.[language] ?? t.junior} coverage={person.coverage?.[language]} language={language} />)}
        </div>
        <ExternalLink source={directory}>{t.waterSource}</ExternalLink>
      </div>
    </section>}

    {locality.engineer && office && <section className="contact-group office-group">
      <h3><Building2 size={18} aria-hidden="true" />{office.name[language]}</h3>
      <div>
        <a className="text-link" href={'tel:' + office.phone}>
          <Phone size={16} aria-hidden="true" /><span className="sr-only">{t.call} {office.name[language]} </span>{office.phone}
        </a>
        {officeInfo}
      </div>
    </section>}
    <section className="contact-group">
      <h3>{t.complaint}</h3>
      <ul className="channel-list">
        <li><a className="text-link" href={'tel:' + authority.helpline}>
          <Phone size={16} aria-hidden="true" />{authority.helpName} · {authority.helpline}
        </a></li>
        {authority.onlineChannels.map(({ url, label }) => <li key={url}>
          <a className="text-link" href={url}>{label[language]}<ArrowUpRight size={15} aria-hidden="true" /></a>
        </li>)}
        <li><a className="text-link" href={authority.digitalChannel}>
          {authority.digitalLabel[language]}<ArrowUpRight size={15} aria-hidden="true" />
        </a></li>
      </ul>
      <ExternalLink source={authority.source}>{t.channelsSource}</ExternalLink>
    </section>

  </div>
}
