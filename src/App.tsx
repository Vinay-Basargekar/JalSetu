import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowRight, ArrowUpRight, Check, ChevronDown, Clipboard,
  Building2, Droplet, Globe2, HardHat, Link2, Mail, MapPin, Newspaper, Phone, Waves, X,
} from 'lucide-react'
import { authorities, checkedOn, directory, localities, news, pmcCare, works, worksIndex, words } from './data'
import type { Language, Locality, LocalNews, WaterWork } from './data'
import { formatAmount } from './TenderBreakdown'
import { WorksShowcase } from './WorksShowcase'
import { useAppearance } from './useAppearance'
import { PlaceSearch } from './PlaceSearch'
import { PostalPanel } from './PostalPanel'
import { areaDestination, fromUrl, placeKey, placeName, wardDestination, wardLocalityNames } from './searchIndex'
import type { Destination } from './searchIndex'
import type { MapMode } from './PuneMap'
import { PuneMap } from './PuneMap'
import { AreaContacts } from './AreaContacts'
import { nagrikPune, neerPune, pcRegionalDirectory, pmcWardDirectory } from './contactDirectory'
import { ExternalLink } from './ExternalLink'
import { localitiesInWard, wardGeometrySource, wardName, wardSources } from './wards'
import type { Ward } from './wards'
import { officeForWard, pmcWardOfficeCheckedOn, pmcWardOfficeSource } from './wardOfficeDirectory'
import { WaterResources, WaterSupply } from './WaterContext'
import { ClassicBrief } from './ClassicBrief'

const copy = {
  en: {
    region: 'Pune & Pimpri-Chinchwad', areaNav: 'Explore', works: 'Public works', updates: 'Local updates',
    intro: 'Water information for your neighbourhood.', subtitle: 'Find local supply notices, the right people to contact, and public works in one place.',
    label: 'Find your locality', placeholder: 'Locality or PIN', search: 'View area', explore: 'Choose a covered locality',
    navSources: 'Sources',
    noResults: 'No match in the areas we cover. Try another spelling or choose a listed locality.',
    selectResult: 'Choose a matching locality.',
    electionWard: '2025 electoral ward',
    wardDirectory: 'Ward boundary sources', wardMap: 'Ward map',
    wardLocalities: 'Locality pins in this ward',
    noWardRecords: 'JalSetu has no indexed locality pins in this ward yet.',
    wardScope: 'Contact assignments use the water department’s service areas.',
    wardOfficeIntro: 'Municipal office responsible for this electoral ward',
    wardOfficer: 'Listed ward office officer',
    wardOfficeNote: 'This is the municipal ward office. Water engineers may serve different areas.',
    wardOfficeChecked: 'Directory checked',
    wardNoOffice: 'A ward-specific office is not verified in this collection. Use the official municipal help channel below.',
    records: 'Works at a glance', tenders: 'Tenders', orders: 'Work orders', checked: 'Sources checked', share: 'Share area', shared: 'Link copied', manualShare: 'Copy this locality link',
    wardOffice: 'Municipal ward office', official: 'Official source', draft: 'Prepare a complaint',
    backToMap: 'Back to map',
    chartCaption: 'Records available in JalSetu',
    all: 'All records', tender: 'Tender published', workOrder: 'Work order issued',
    tenderAmount: 'Published tender amount', estimate: 'Tender estimate', missingAmount: 'Amount unavailable',
    payment: 'Actual payment not verified', source: 'Source', agreement: 'Agreement', noWorks: 'No matching works in this collection.',
    recordDetails: 'Record details and documents',
    allContacts: 'All contacts and complaint channels', showRecords: 'Show work records', showUpdates: 'Show local reports',
    regionalContext: 'Regional water context',
    moreHelp: (area: string) => `More help in ${area}`,
    projectInfo: 'Project information', contractor: 'Contractor', awarded: 'Awarded value', deadline: 'Completion deadline',
    unavailable: 'Not verified in current index', documents: 'Available documents', sourceDate: 'Record date',
    noNotice: 'No current official notice on file', unknown: 'Water availability has not been verified.',
    noNews: 'No local news in this collection.', news: 'News report', read: 'Read report',
    footer: 'Independent civic information for Pune and Pimpri-Chinchwad.',
    directoryLabel: 'PCMC water directory', worksSourceLabel: 'PCMC work orders',
    regionalLabel: 'PCMC regional offices', wardLabel: 'PMC ward office directory', independent: 'Independent Pune resources',
    nagrikLabel: 'Nagrik civic directory', neerLabel: 'Neer Vazhvu city water dashboard',
    sources: 'Sources and coverage', coverage: 'JalSetu indexes selected public records. Check the original source for the latest status. Map pins show approximate localities.',
    overview: 'Overview', people: 'Contacts', worksTab: 'Works', updatesTab: 'Updates', department: 'Water Supply Department',
    viewWorks: 'View public works', viewUpdates: 'Read local updates', completion: 'Completion',
    referenced: 'Referenced', published: 'Published', issued: 'Issued', unknownStage: 'Unverified', tenderStep: 'Tender', orderStep: 'Work order',
    timeline: 'Procurement timeline', illustration: 'Illustration', noActivity: 'No work records indexed for this area.',
    photoCredit: 'Shaniwar Wada photo by Vasukrishnan57, resized from Wikimedia Commons',
    areaWorks: (area: string) => 'Water works in ' + area,
    issue: 'Water issue', details: 'What happened?', detailHint: 'Mention when it started and a nearby landmark, if useful.',
    create: 'Create draft', close: 'Close', edit: 'Edit your draft', copy: 'Copy draft', copied: 'Draft copied',
    copyError: 'Select and copy the draft manually.', complaint: 'Water complaint',
  },
  mr: {
    region: 'पुणे आणि पिंपरी चिंचवड', areaNav: 'परिसर शोधा', works: 'पाणीपुरवठ्याची कामे', updates: 'घडामोडी',
    intro: 'तुमच्या परिसरातील पाणीपुरवठ्याची माहिती', subtitle: 'पाणीपुरवठ्याच्या सूचना, संपर्क आणि सार्वजनिक कामांची माहिती एकाच ठिकाणी.',
    label: 'तुमचा परिसर शोधा', placeholder: 'परिसर किंवा पिन', search: 'शोधा', explore: 'परिसर निवडा',
    navSources: 'स्रोत',
    noResults: 'जुळणारा परिसर सापडला नाही. दुसरे नाव किंवा यादीतील परिसर निवडा.',
    selectResult: 'जुळणारा परिसर निवडा.',
    electionWard: '२०२५ निवडणूक प्रभाग',
    wardDirectory: 'प्रभाग सीमांचे स्रोत', wardMap: 'प्रभाग नकाशा',
    wardLocalities: 'या प्रभागातील परिसरांच्या खुणा',
    noWardRecords: 'जलसेतूवर या प्रभागातील परिसरांच्या नोंदी अद्याप नाहीत.',
    wardScope: 'संपर्क पाणीपुरवठा विभागाच्या सेवा क्षेत्रानुसार दिले आहेत.',
    wardOfficeIntro: 'या निवडणूक प्रभागासाठी महापालिकेचे कार्यालय',
    wardOfficer: 'निर्देशिकेत नमूद क्षेत्रीय अधिकारी',
    wardOfficeNote: 'हे महापालिकेचे क्षेत्रीय कार्यालय आहे. पाणीपुरवठा अभियंत्यांची सेवा क्षेत्रे वेगळी असू शकतात.',
    wardOfficeChecked: 'निर्देशिका तपासली',
    wardNoOffice: 'या संग्रहात प्रभागाचे कार्यालय पडताळलेले नाही. खालील अधिकृत महापालिका संपर्क वापरा.',
    records: 'कामांचा आढावा', tenders: 'निविदा', orders: 'कार्यादेश', checked: 'स्रोत तपासले', share: 'परिसराची लिंक', shared: 'लिंक कॉपी झाली', manualShare: 'परिसराची लिंक कॉपी करा',
    wardOffice: 'महापालिका क्षेत्रीय कार्यालय', official: 'अधिकृत स्रोत', draft: 'तक्रारीचा मसुदा',
    chartCaption: 'जलसेतूवरील उपलब्ध नोंदी',
    all: 'सर्व नोंदी', tender: 'निविदा प्रसिद्ध', workOrder: 'कार्यादेश जारी',
    tenderAmount: 'प्रसिद्ध निविदा रक्कम', estimate: 'निविदेची अंदाजित रक्कम', missingAmount: 'रक्कम उपलब्ध नाही',
    payment: 'देयकाची पुष्टी उपलब्ध नाही', source: 'स्रोत', agreement: 'करारनामा', noWorks: 'या संग्रहात जुळणारी कामे सापडली नाहीत.',
    noNotice: 'सध्याची अधिकृत सूचना उपलब्ध नाही', unknown: 'पाण्याची उपलब्धता पडताळलेली नाही.',
    backToMap: 'नकाशाकडे परत',
    recordDetails: 'नोंदीचे तपशील आणि कागदपत्रे',
    allContacts: 'सर्व संपर्क आणि तक्रार पर्याय', showRecords: 'कामांच्या नोंदी पाहा', showUpdates: 'स्थानिक बातम्या पाहा',
    regionalContext: 'प्रादेशिक जलस्रोतांचा संदर्भ',
    moreHelp: (area: string) => `${area} परिसरातील मदतीचे इतर पर्याय`,
    projectInfo: 'प्रकल्पाची माहिती', contractor: 'कंत्राटदार', awarded: 'मंजूर कंत्राट रक्कम', deadline: 'पूर्ण होण्याची मुदत',
    unavailable: 'सध्याच्या संग्रहात पडताळलेले नाही', documents: 'उपलब्ध कागदपत्रे', sourceDate: 'नोंदीची तारीख',
    noNews: 'या संग्रहात स्थानिक बातम्या नाहीत.', news: 'बातमी', read: 'बातमी वाचा',
    footer: 'पुणे आणि पिंपरी चिंचवडसाठी स्वतंत्र नागरी माहिती.',
    directoryLabel: 'PCMC पाणीपुरवठा संपर्क', worksSourceLabel: 'PCMC कार्यादेश',
    regionalLabel: 'PCMC क्षेत्रीय कार्यालये', wardLabel: 'PMC क्षेत्रीय कार्यालयांची निर्देशिका', independent: 'पुण्यासाठी स्वतंत्र माहिती स्रोत',
    nagrikLabel: 'Nagrik नागरी निर्देशिका', neerLabel: 'Neer Vazhvu शहराचा पाणीविषयक डॅशबोर्ड',
    sources: 'स्रोत आणि व्याप्ती', coverage: 'जलसेतूवर निवडक सार्वजनिक नोंदी आहेत. ताज्या माहितीसाठी मूळ स्रोत तपासा. नकाशावरील खुणा अंदाजे परिसर दाखवतात.',
    overview: 'आढावा', people: 'संपर्क', worksTab: 'कामे', updatesTab: 'घडामोडी', department: 'पाणीपुरवठा विभाग',
    viewWorks: 'सार्वजनिक कामे पाहा', viewUpdates: 'स्थानिक घडामोडी वाचा', completion: 'काम पूर्ण',
    referenced: 'संदर्भ उपलब्ध', published: 'प्रसिद्ध', issued: 'जारी', unknownStage: 'पडताळणी बाकी', tenderStep: 'निविदा', orderStep: 'कार्यादेश',
    timeline: 'कामाच्या नोंदींचा क्रम', illustration: 'प्रातिनिधिक चित्र', noActivity: 'या परिसरातील कामांच्या नोंदी उपलब्ध नाहीत.',
    photoCredit: 'शनिवारवाड्याचे छायाचित्र वासुकृष्णन५७, विकिमीडिया कॉमन्सवरील आकार बदललेली प्रत',
    areaWorks: (area: string) => area + ' परिसरातील पाणीपुरवठ्याची कामे',
    issue: 'पाणीपुरवठ्याची समस्या', details: 'काय झाले?', detailHint: 'शक्य असल्यास समस्या कधी सुरू झाली आणि जवळची खूण लिहा.',
    create: 'मसुदा तयार करा', close: 'बंद करा', edit: 'मसुदा संपादित करा', copy: 'मसुदा कॉपी करा', copied: 'मसुदा कॉपी झाला',
    copyError: 'मसुदा निवडून स्वतः कॉपी करा.', complaint: 'पाणीपुरवठ्याविषयी तक्रार',
  },
}

const issues = [
  words('No water supply', 'पाणी येत नाही'),
  words('Low pressure', 'पाण्याचा दाब कमी आहे'),
  words('Dirty water', 'गढूळ पाणी येत आहे'),
  words('Pipeline leak', 'जलवाहिनीला गळती आहे'),
]

const formatDate = (date: string, language: Language) => new Intl.DateTimeFormat(
  language === 'en' ? 'en-IN' : 'mr-IN',
  { dateStyle: 'medium', timeZone: 'UTC' },
).format(new Date(date))

function getLocation() {
  const params = new URLSearchParams(window.location.search)
  return {
    place: fromUrl(params),
    language: (params.get('lang') === 'mr' ? 'mr' : 'en') as Language,
  }
}

function locationUrl(place: Destination, language: Language) {
  const url = new URL(window.location.href)
  for (const key of ['area','ward','pin']) url.searchParams.delete(key)
  url.searchParams.set(place.kind, placeKey(place))
  if (language === 'mr') url.searchParams.set('lang', language)
  else url.searchParams.delete('lang')
  url.hash = ''
  return url
}

function WorkCard({ work, language }: { work: WaterWork; language: Language }) {
  const t = copy[language]
  return <article className="work-card" id={work.id} tabIndex={-1}>
    <div className="work-summary">
      <span className="section-icon" aria-hidden="true"><HardHat size={20} /></span>
      <div className="work-description">
        <h3>{work.title[language]}</h3>
        <p className="work-scope"><MapPin size={15} aria-hidden="true" />{work.scope[language]}</p>
      </div>
      <div className="work-primary-amount">
        <span>{work.amount ? t[work.amount.kind] : t.missingAmount}</span>
        {work.amount && <strong>{formatAmount(work.amount.rupees, language)}</strong>}
      </div>
    </div>
    <details className="work-disclosure">
      <summary>{t.recordDetails}<ChevronDown size={17} aria-hidden="true" /></summary>
      <div className="work-disclosure-body">
        <p>{work.authority} · {work.reference} · {work.date ? formatDate(work.date, language) : work.fiscalYear}</p>
        <h4>{t.projectInfo}</h4>
        <dl className="work-detail-grid">
          <div><dt>{t.contractor}</dt><dd>{t.unavailable}</dd></div>
          <div><dt>{t.awarded}</dt><dd>{t.unavailable}</dd></div>
          <div><dt>{t.deadline}</dt><dd>{t.unavailable}</dd></div>
          <div><dt>{t.completion}</dt><dd>{t.unknownStage}</dd></div>
          <div><dt>{t.payment}</dt><dd>{t.unknownStage}</dd></div>
        </dl>
        <h4>{t.documents}</h4>
        <ol className="work-documents">
          <li><span>{work.stage === 'workOrder' ? t.workOrder : t.tender}{work.date && <> · {t.sourceDate}: <time dateTime={work.date}>{formatDate(work.date, language)}</time></>}</span><ExternalLink source={work.source}>{work.source.label}</ExternalLink></li>
          {work.supportingSource && <li><span>{t.agreement}</span><ExternalLink source={work.supportingSource}>{work.supportingSource.label}</ExternalLink></li>}
        </ol>
      </div>
    </details>
  </article>
}

function UpdateCard({ item, language }: { item: LocalNews; language: Language }) {
  const t = copy[language]
  return <article className="news">
    {item.illustration && <figure className="news-image">
      <img src={item.illustration} width="440" height="330" alt="" loading="lazy" />
      <figcaption>{t.illustration}</figcaption>
    </figure>}
    <div>
      <p className="micro-label">{item.source.label} · <time dateTime={item.date}>{formatDate(item.date, language)}</time></p>
      <h3>{item.title[language]}</h3>
      <p className="news-summary">{item.summary[language]}</p>
      <ExternalLink source={item.source}>{t.read}</ExternalLink>
    </div>
  </article>
}

function ComplaintDialog({ locality, language, dialog }: {
  locality: Locality
  language: Language
  dialog: React.RefObject<HTMLDialogElement | null>
}) {
  const t = copy[language]
  const [issue, setIssue] = useState('0')
  const [details, setDetails] = useState('')
  const [draft, setDraft] = useState<string | null>(null)
  const [status, setStatus] = useState('')
  const draftField = useRef<HTMLTextAreaElement>(null)

  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const area = locality.name[language]
    const description = issues[Number(issue)][language]
    const authority = authorities[locality.authority].name[language]
    setStatus('')
    setDraft(language === 'en'
      ? `To the Water Supply Department, ${authority}\n\nI am reporting the following water issue in ${area}: ${description}.\n\n${details.trim()}\n\nPlease investigate and let me know the next steps.\n\nThank you.`
      : `प्रति, पाणीपुरवठा विभाग, ${authority}\n\n${area} परिसरातील पाणीपुरवठ्याबाबत माझी तक्रार: ${description}.\n\n${details.trim()}\n\nकृपया या समस्येची पाहणी करून पुढील कार्यवाही कळवावी.\n\nधन्यवाद.`)
    requestAnimationFrame(() => draftField.current?.focus())
  }

  async function copyDraft() {
    if (draft === null) return
    try {
      await navigator.clipboard.writeText(draft)
      setStatus(t.copied)
    } catch {
      draftField.current?.select()
      setStatus(t.copyError)
    }
  }

  return <dialog ref={dialog} className="complaint-dialog" aria-labelledby="complaint-heading">
    <div className="flex items-start justify-between gap-4">
      <h2 id="complaint-heading">{t.complaint}</h2>
      <form method="dialog"><button className="icon-button" aria-label={t.close}><X size={20} aria-hidden="true" /></button></form>
    </div>
    <p className="dialog-area">{locality.name[language]} · {locality.authority}</p>
    <form method="post" aria-labelledby="complaint-heading" onSubmit={generate} className="draft-form">
      <label htmlFor="issue">{t.issue}</label>
      <select id="issue" name="issue" value={issue} onChange={(event) => setIssue(event.target.value)}>
        {issues.map((item, index) => <option key={item.en} value={index}>{item[language]}</option>)}
      </select>
      <label htmlFor="details">{t.details}</label>
      <textarea id="details" name="details" rows={3} maxLength={1000} required value={details}
        aria-describedby="details-hint" onChange={(event) => {
          event.target.setCustomValidity(event.target.value.trim() || !event.target.value ? '' : t.detailHint)
          setDetails(event.target.value)
        }} />
      <small id="details-hint">{t.detailHint}</small>
      <button type="submit" className="button primary self-start">{t.create}<ArrowRight size={16} aria-hidden="true" /></button>
    </form>
    {draft !== null && <div className="draft-output">
      <label htmlFor="draft-text">{t.edit}</label>
      <textarea ref={draftField} id="draft-text" rows={8} value={draft} onChange={(event) => { setDraft(event.target.value); setStatus('') }} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="button secondary" onClick={copyDraft}><Clipboard size={16} aria-hidden="true" />{t.copy}</button>
        <a className="button primary" href={authorities[locality.authority].digitalChannel}>
          {authorities[locality.authority].digitalLabel[language]}<ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
      <p role="status">{status}</p>
    </div>}
  </dialog>
}

function WardPanel({ ward, language, onSelect }: {
  ward: Ward
  language: Language
  onSelect: (area: Locality) => void
}) {
  const t = copy[language]
  const areas = localitiesInWard(ward)
  const authority = authorities[ward.authority]
  const office = officeForWard(ward)

  return <section id="my-area" className="area-panel" aria-labelledby="ward-heading" tabIndex={-1}>
    <a className="back-to-map" href="#map-heading">← {t.backToMap}</a>
    <div className="ward-title" aria-live="polite">
      <p className="micro-label">{t.electionWard} · {ward.authority}</p>
      <div className="area-heading"><h2 id="ward-heading" tabIndex={-1}>{wardName(ward, language)}</h2></div>
      <p className="area-context">{authority.name[language]}</p>
      {wardLocalityNames(ward,language) && <p className="area-context">{wardLocalityNames(ward,language)}</p>}
    </div>
    {office ? <section className="ward-office-card" aria-labelledby="ward-office-heading">
      <p className="micro-label">{t.wardOfficeIntro}</p>
      <h3 id="ward-office-heading"><Building2 size={18} aria-hidden="true" />{office.name}</h3>
      <p>{office.address}</p>
      <div className="ward-office-contacts">
        <a href={'tel:' + office.phone}><Phone size={16} aria-hidden="true" />{office.phone}</a>
        <a href={'mailto:' + office.email}><Mail size={16} aria-hidden="true" />{office.email}</a>
      </div>
      {office.officers.map(person => <p key={person.phone} className="ward-officer">{t.wardOfficer}: {person.name} · <a href={'tel:' + person.phone}>{person.phone}</a></p>)}
      <p className="ward-office-note">{t.wardOfficeNote}</p>
      <p className="ward-office-source"><ExternalLink source={pmcWardOfficeSource}>{t.official}</ExternalLink> · {t.wardOfficeChecked} <time dateTime={pmcWardOfficeCheckedOn}>{formatDate(pmcWardOfficeCheckedOn, language)}</time></p>
    </section> : <p className="ward-office-note">{t.wardNoOffice}</p>}
    <section className="ward-coverage" aria-labelledby="ward-coverage-heading">
      <h3 id="ward-coverage-heading">{t.wardLocalities}</h3>
      {areas.length ? <ul className="ward-localities">
        {areas.map((area) => <li key={area.id}>
          <button type="button" onClick={() => onSelect(area)}>
            <MapPin size={16} aria-hidden="true" />
            <span>{area.name[language]}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </li>)}
      </ul> : <p className="no-news">{t.noWardRecords}</p>}
      <p className="area-context">{t.wardScope}</p>
    </section>
    <div className="ward-area-links">
      <a className="text-link" href={'tel:' + authority.helpline}>
        <Phone size={16} aria-hidden="true" />{authority.helpName} · {authority.helpline}
      </a>
      {ward.authority === 'PCMC' && <ExternalLink source={directory}>{t.directoryLabel}</ExternalLink>}
      <ExternalLink source={wardSources[ward.authority]}>{t.wardMap + ' · ' + wardSources[ward.authority].label}</ExternalLink>
    </div>
  </section>
}

export function App() {
  const appearance = useAppearance()
  const [{ place, language }, setLocation] = useState(getLocation)
  const lastArea = useRef(place.kind === 'area' ? place.area : localities[0])
  const locality = place.kind === 'area' ? place.area : lastArea.current
  const ward = place.kind === 'ward' ? place.ward : null
  const postal = place.kind === 'pin' ? place.pin : null
  const [mapMode, setMapMode] = useState<MapMode>('wards')
  const [mapRequest, setMapRequest] = useState(0)
  const mapHeading = useRef<HTMLElement>(null)
  const [filter, setFilter] = useState<'all' | WaterWork['stage']>('all')
  const [shareState, setShareState] = useState<'idle' | 'copied' | 'manual'>('idle')
  const [contactsOpen, setContactsOpen] = useState(true)
  const locationSearch = useRef(window.location.search)
  const heading = useRef<HTMLHeadingElement>(null)
  const focusArea = useRef(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const t = copy[language]
  const authority = authorities[locality.authority]
  const scopeName = placeName(place, language)
  const localityIds = new Set(postal ? postal.localities : ward ? localitiesInWard(ward).map(({ id }) => id) : [locality.id])
  const localWorks = works.filter((work) => work.localities.some((id) => localityIds.has(id)))
  const visibleWorks = localWorks.filter((work) => filter === 'all' || work.stage === filter)
  const localNews = news.filter((item) => item.localities.some((id) => localityIds.has(id)))

  useEffect(() => {
    function restoreLocation() {
      const search = window.location.search
      if (search === locationSearch.current) return
      locationSearch.current = search
      const restored = getLocation()
      if (restored.place.kind === 'area') lastArea.current = restored.place.area
      setLocation(restored)
      setMapMode('wards')
      setMapRequest(count => count + 1)
      setFilter('all')
      setShareState('idle')
    }
    window.addEventListener('popstate', restoreLocation)
    return () => window.removeEventListener('popstate', restoreLocation)
  }, [])

  useEffect(() => {
    document.documentElement.lang = language
    document.title = scopeName + ' · JalSetu'
  }, [language, scopeName])

  useEffect(() => {
    setContactsOpen(true)
  }, [locality.id])

  function choose(next: Destination, nextLanguage = language) {
    const url = locationUrl(next, nextLanguage)
    if (url.href !== window.location.href) window.history.pushState(null, '', url)
    locationSearch.current = url.search
    if (next.kind === 'area') lastArea.current = next.area
    setLocation({ place: next, language: nextLanguage })
    setFilter('all')
    setShareState('idle')
  }

  useLayoutEffect(() => {
    if (focusArea.current) {
      focusArea.current = false
      document.querySelector<HTMLElement>('#my-area h2')?.focus()
    }
  }, [place])

  function selectWard(next: Ward | null) {
    focusArea.current = true
    choose(next ? wardDestination(next) : areaDestination(locality))
  }

  function selectArea(next: Locality) {
    if (place.kind === 'area' && next.id === locality.id) heading.current?.focus()
    else focusArea.current = true
    choose(areaDestination(next))
  }

  function locate(next: Destination) {
    choose(next)
    setMapMode('wards')
    setMapRequest(count => count + 1)
    mapHeading.current?.focus({ preventScroll: true })
    mapHeading.current?.scrollIntoView({ block: 'start' })
  }

  async function share() {
    const url = locationUrl(place, language).href
    try {
      await navigator.clipboard.writeText(url)
      setShareState('copied')
    } catch {
      setShareState('manual')
    }
  }

  return <>
    <a href="#hero-title" className="skip-link">{t.areaNav}</a>
    <header className="site-header">
      <div className="wrap header-inner">
        <a href={language === 'mr' ? '/?lang=mr' : '/'} className="brand" aria-label="JalSetu">
          <span className="brand-icon"><Droplet size={21} aria-hidden="true" /></span><span>JalSetu</span>
        </a>
        <nav aria-label={language === 'en' ? 'Page sections' : 'पानावरील विभाग'}>
          <a href="#explore">{t.areaNav}</a><a href="#works">{t.works}</a><a href="#sources">{t.navSources}</a>
        </nav>
        <div className="header-preferences">
          <label className="appearance-picker">
            <span className="sr-only">{language === 'en' ? 'Appearance' : 'दिसण्याची शैली'}</span>
            <select value={appearance.theme} onChange={event => appearance.setTheme(event.target.value as typeof appearance.theme)}
              aria-keyshortcuts={appearance.shortcut ? 'C' : undefined}>
              <option value="classic">{language === 'en' ? 'Classic' : 'मूळ शैली'}</option>
              <option value="nouveau">{language === 'en' ? 'Art Nouveau' : 'आर्ट नुवो'}</option>
              <option value="minimal">{language === 'en' ? '90s Minimalism' : '९० च्या दशकातील मिनिमल'}</option>
            </select>
            {appearance.shortcut && <kbd aria-hidden="true">C</kbd>}
          </label>
          <button type="button" className="language-toggle" onClick={() => choose(place, language === 'en' ? 'mr' : 'en')}>
          <Globe2 size={17} aria-hidden="true" /><span lang={language === 'en' ? 'mr' : 'en'}>{language === 'en' ? 'मराठी' : 'English'}</span>
          </button>
        </div>
      </div>
    </header>

    <main>
      <section className="hero" id="explore" aria-labelledby="hero-title">
        <div className="hero-plate" aria-hidden="true">
          <i className="plate-sprig sprig-left" /><i className="plate-sprig sprig-right" />
          <img className="hero-photo" src="/images/shaniwar-wada.webp"
          srcSet="/images/shaniwar-wada-small.webp 760w, /images/shaniwar-wada.webp 1400w"
          sizes="(max-width: 49rem) 62vw, (max-width: 96rem) 48vw, 768px"
          width="1400" height="1050" alt="" />
        </div>
        <div className="wrap hero-content">
          <div className="hero-heading">
            <p className="hero-region"><MapPin size={16} aria-hidden="true" />{t.region}</p>
            <h1 id="hero-title" tabIndex={-1}>{t.intro}</h1>
            <p className="hero-subtitle">{t.subtitle}</p>
          </div>
          <PlaceSearch place={place} language={language} onSelect={locate} />
          <p className="hero-authority"><Building2 size={17} aria-hidden="true" />{postal ? scopeName + ' · ' + postal.offices.join(', ') :
            ward ? scopeName : authority.name[language] + (locality.area ? ' · ' + locality.area[language] : '')}</p>
        </div>
      </section>

      <div className="wrap dashboard">
        {appearance.theme !== 'classic' && <WaterSupply authority={postal ? undefined : ward?.authority ?? locality.authority} language={language} />}
        <div className="explorer">
          <section className="map-panel" ref={mapHeading} tabIndex={-1} aria-labelledby="map-heading">
            <PuneMap language={language} locality={locality} postal={postal} locateRequest={mapRequest} mode={mapMode} onModeChange={setMapMode} onSelect={selectArea} ward={ward} onWardSelect={selectWard} />
          </section>
          {appearance.theme === 'classic' && <ClassicBrief name={scopeName} authority={postal ? undefined : ward?.authority ?? locality.authority}
            locality={!postal && !ward ? locality : undefined} language={language} />}

          {postal ? <PostalPanel pin={postal} language={language} onSelect={locate} /> : ward ? <WardPanel ward={ward} language={language} onSelect={selectArea} /> :
          <section id="my-area" className="area-panel" aria-labelledby="area-heading" tabIndex={-1}>
            <a className="back-to-map" href="#map-heading">← {t.backToMap}</a>
            <div className="area-heading">
              <div>
                <h2 id="area-heading" tabIndex={-1} ref={heading}>{appearance.theme === 'classic' ? t.moreHelp(locality.name[language]) : locality.name[language]}</h2>
                {appearance.theme !== 'classic' && <>
                  <p className="area-context">{authority.name[language]} ({locality.authority})</p>
                  {locality.area && <p className="area-context service-area">{locality.area[language]}</p>}
                </>}
              </div>
              <button className="share-button" type="button" onClick={share} aria-label={t.share} title={t.share}>
                {shareState === 'copied' ? <Check size={19} aria-hidden="true" /> : <Link2 size={19} aria-hidden="true" />}
              </button>
            </div>
            {shareState === 'manual' && <input className="share-input" aria-label={t.manualShare} readOnly
              value={locationUrl(place, language).href} onFocus={(event) => event.currentTarget.select()} />}
            <span role="status" className="sr-only">{shareState === 'copied' ? t.shared : shareState === 'manual' ? t.manualShare : ''}</span>
            {appearance.theme === 'classic' ? <details className="classic-contact-details" open={contactsOpen}
              onToggle={event => setContactsOpen(event.currentTarget.open)}>
              <summary>{t.allContacts}<ChevronDown size={18} aria-hidden="true" /></summary>
              <AreaContacts locality={locality} language={language} onComplaint={() => dialog.current?.showModal()} />
            </details> : <AreaContacts locality={locality} language={language} onComplaint={() => dialog.current?.showModal()} />}
          </section>}
        </div>

        <div className="area-records">
          <section id="works" className="content-card" aria-labelledby="works-heading">
            <div className="section-heading works-heading">
              <div><p className="works-eyebrow"><HardHat size={18} aria-hidden="true" />{language === 'en' ? 'Infrastructure & projects' : 'पायाभूत सुविधा आणि प्रकल्प'}</p>
                <h2 id="works-heading">{t.areaWorks(scopeName)}</h2>
                <p className="works-intro">{language === 'en' ? 'Explore indexed water infrastructure and procurement records for this area.' : 'या परिसरातील नोंदवलेली पाणीपुरवठ्याची कामे आणि खरेदी प्रक्रियेतील नोंदी पाहा.'}</p></div>
              <label className="filter">
                <span className="sr-only">{language === 'en' ? 'Filter by procurement stage' : 'कामाची स्थिती निवडा'}</span>
                <select value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}>
                  <option value="all">{t.all}</option><option value="workOrder">{t.workOrder}</option><option value="tender">{t.tender}</option>
                </select>
              </label>
            </div>
            <WorksShowcase works={visibleWorks} language={language} />
            {appearance.theme === 'classic' ? <>
              {visibleWorks[0] && <p className="classic-work-preview"><strong>{visibleWorks[0].title[language]}</strong><span><MapPin size={15} aria-hidden="true" />{visibleWorks[0].scope[language]}</span></p>}
              <details className="classic-section-details">
                <summary>{t.showRecords} ({visibleWorks.length})<ChevronDown size={18} aria-hidden="true" /></summary>
                {visibleWorks.length ? <div className="work-list">
                  {visibleWorks.map((work) => <WorkCard key={work.id} work={work} language={language} />)}
                </div> : <p className="empty">{localWorks.length ? t.noWorks : t.noActivity}</p>}
              </details>
            </> : visibleWorks.length ? <div className="work-list">
              {visibleWorks.map((work) => <WorkCard key={work.id} work={work} language={language} />)}
            </div> : <p className="empty">{localWorks.length ? t.noWorks : t.noActivity}</p>}
          </section>
          <section id="updates" className="content-card" aria-labelledby="updates-heading">
            <div className="section-heading"><h2 id="updates-heading"><Newspaper size={22} aria-hidden="true" />{t.updates}</h2></div>
            {appearance.theme === 'classic' ? <details key={placeKey(place)} className="classic-section-details" open>
              <summary>{t.showUpdates} ({localNews.length})<ChevronDown size={18} aria-hidden="true" /></summary>
              {localNews.length ? localNews.map((item) => <UpdateCard key={item.id} item={item} language={language} />)
                : <p className="no-news">{t.noNews}</p>}
            </details> : localNews.length ? localNews.map((item) => <UpdateCard key={item.id} item={item} language={language} />)
              : <p className="no-news">{t.noNews}</p>}
          </section>
          {appearance.theme === 'classic' ? <details key={placeKey(place)} id="regional" className="classic-regional-context content-card" open>
            <summary><span><Waves size={21} aria-hidden="true" />{t.regionalContext}</span><small>{language === 'en' ? 'Snapshot: 3 Dec 2026 · not a local supply reading' : 'नोंद: ३ डिसेंबर २०२६ · स्थानिक पुरवठ्याची नोंद नाही'}</small><ChevronDown size={18} aria-hidden="true" /></summary>
            <WaterResources language={language} />
          </details> : <WaterResources language={language} />}
        </div>

      </div>
    </main>
    <footer className="site-footer" id="sources">
      <div className="wrap footer-content">
        <div className="footer-main">
          <div className="footer-identity">
            <a href="#explore" className="brand" aria-label="JalSetu">
              <span className="brand-icon"><Droplet size={21} aria-hidden="true" /></span><span>JalSetu</span>
            </a>
            <p>{t.footer}</p>
          </div>
          <details className="footer-sources">
            <summary>{t.sources}<ChevronDown size={16} aria-hidden="true" /></summary>
          <div className="sources-panel">
            <p>{t.coverage}</p>
            <ul className="source-links">
              <li><ExternalLink source={directory}>{t.directoryLabel}</ExternalLink></li>
              <li><ExternalLink source={pcRegionalDirectory}>{t.regionalLabel}</ExternalLink></li>
              <li><ExternalLink source={pmcWardDirectory}>{t.wardLabel}</ExternalLink></li>
              <li><ExternalLink source={worksIndex}>{t.worksSourceLabel}</ExternalLink></li>
              <li><ExternalLink source={pmcCare}>{'PMC CARE'}</ExternalLink></li>
              <li><ExternalLink source={wardGeometrySource}>{t.wardDirectory}</ExternalLink></li>
            </ul>
            <h3 className="independent-sources">{t.independent}</h3>
            <ul className="source-links">
              <li><ExternalLink source={nagrikPune}>{t.nagrikLabel}</ExternalLink></li>
              <li><ExternalLink source={neerPune}>{t.neerLabel}</ExternalLink></li>
            </ul>
          </div>
          </details>
        </div>
        <div className="footer-credits">
          <label className="shortcut-setting"><input type="checkbox" checked={appearance.shortcut}
            onChange={event => appearance.setShortcut(event.target.checked)} />{language === 'en' ? 'Use C to cycle styles' : 'शैली बदलण्यासाठी C वापरा'}</label>
          <p>{t.checked} <time dateTime={checkedOn}>{formatDate(checkedOn, language)}</time></p>
          <p><a href="https://commons.wikimedia.org/wiki/File:Shaniwar_Wada,_Pune.jpg">{t.photoCredit}</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></p>
        </div>
      </div>
      <div className="footer-skyline" aria-hidden="true">
        <img src="/images/pune-skyline.webp" width="1760" height="587" alt="" loading="lazy" />
      </div>
    </footer>
    <ComplaintDialog key={locality.id + language} locality={locality} language={language} dialog={dialog} />
  </>
}
