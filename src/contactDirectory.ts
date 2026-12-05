import { words } from './data'
import type { Engineer, Locality, Localized, Source } from './data'

export interface WardOffice {
  name: Localized
  phone: string
  email: string
  address: Localized
  source: Source
  officer?: { name: Localized; phone: string }
}

const deputy = words('Deputy Engineer · Water Supply', 'उपअभियंता · पाणीपुरवठा')
const executive = words('Executive Engineer · Water Supply', 'कार्यकारी अभियंता · पाणीपुरवठा')

const dhumal = { name: words('Pravin Dhumal', 'प्रविण धुमाळ'), phone: '9922501270', role: deputy }
const morar = { name: words('Sharad Moramare', 'शरद मोरमारे'), phone: '8380059427', role: deputy }
const genge = { name: words('Hrishikesh Genge', 'ह्रषिकेश गेंगजे'), phone: '9552522016', role: deputy }
const pavara = { name: words('Saket Pavara', 'साकेत पावरा'), phone: '8380059429', role: deputy }
const baride = { name: words('Mahesh Baride', 'महेश बरीदे'), phone: '9922501770', role: executive }
const gujar = { name: words('Jaykumar Gujar', 'जयकुमार गुजर'), phone: '9922501138', role: executive }

export const pcRegionalDirectory: Source = {
  label: 'PCMC regional offices',
  url: 'https://www.pcmcindia.gov.in/ward_info',
}

const pcOfficeSource = (zone: string): Source => ({
  ...pcRegionalDirectory,
  url: pcRegionalDirectory.url + '#' + zone + '-zone',
})

export const pmcWardDirectory: Source = {
  label: 'PMC ward office directory',
  url: 'https://webadmin.pmc.gov.in/api/ward/ward_offices?lang=en',
}

const offices = {
  b: {
    name: words('B Zone Regional Office', 'ब क्षेत्रीय कार्यालय'),
    phone: '02027350153', email: 'bzone@pcmcindia.gov.in',
    address: words('Link Road, Elpro company premises, Chinchwad Gaon, Pune 411033',
      'लिंक रोड, एलप्रो कंपनी आवार, चिंचवडगाव, पुणे ४११०३३'),
    source: pcOfficeSource('b'),
  },
  d: {
    name: words('D Zone Regional Office', 'ड क्षेत्रीय कार्यालय'),
    phone: '02027277898', email: 'dzone@pcmcindia.gov.in',
    address: words('Aundh–Ravet Road, Rahatani 411017', 'औंध–रावेत रोड, रहाटणी ४११०१७'),
    source: pcOfficeSource('d'),
  },
  f: {
    name: words('F Zone Regional Office', 'फ क्षेत्रीय कार्यालय'),
    phone: '02027230410', email: 'fzone@pcmcindia.gov.in',
    address: words('Old New Town Development Authority building, Lokmanya Tilak Chowk, Nigdi 411044',
      'नवनगर विकास प्राधिकरण कार्यालयाची जुनी इमारत, लोकमान्य टिळक चौक, निगडी ४११०४४'),
    source: pcOfficeSource('f'),
  },
  g: {
    name: words('G Zone Regional Office', 'ग क्षेत्रीय कार्यालय'),
    phone: '7887879555', email: 'gzone@pcmcindia.gov.in',
    address: words('Third floor, new administrative building, behind Dilip Vengsarkar Cricket Academy, Thergaon, Pune',
      'तिसरा मजला, नवीन प्रशासकीय इमारत, दिलीप वेंगसरकर क्रिकेट अकादमीमागे, थेरगाव, पुणे'),
    source: pcOfficeSource('g'),
  },
  sinhgad: {
    name: words('Sinhgad Road Ward Office', 'सिंहगड रोड क्षेत्रीय कार्यालय'),
    phone: '02025508200', email: 'sinhgadroad@punecorporation.org',
    address: words('Rajmata Jijau Multipurpose Center, near Goyalganga Society, Vadgaon Budruk, Pune 411041',
      'राजमाता जिजाऊ बहुउद्देशीय केंद्र, गोयलगंगा सोसायटीजवळ, वडगाव बुद्रुक, पुणे ४११०४१'),
    source: pmcWardDirectory,
    officer: { name: words('Pradnya Potdar', 'प्रज्ञा पोतदार'), phone: '7722004567' },
  },
} satisfies Record<string, WardOffice>

// The escalation assignments follow the merged rows in the official PCMC
// water directory. The administrative offices come from the regional directory.
const profiles: Partial<Record<string, { office: WardOffice; escalation: Engineer[] }>> = {
  wakad: { office: offices.d, escalation: [dhumal, baride] },
  tathawade: { office: offices.d, escalation: [dhumal, baride] },
  punawale: { office: offices.d, escalation: [dhumal, baride] },
  ravet: {
    office: offices.b, escalation: [
      { ...dhumal, coverage: words('Service area 16B', 'सेवा क्षेत्र १६ ब') },
      { ...morar, coverage: words('Service area 17B', 'सेवा क्षेत्र १७ ब') },
      baride,
    ],
  },
  kalewadi: { office: offices.b, escalation: [genge, baride] },
  thergaon: { office: offices.g, escalation: [genge, baride] },
  'pimple-saudagar': { office: offices.d, escalation: [pavara, baride] },
  chikhali: { office: offices.f, escalation: [gujar] },
  dhayari: { office: offices.sinhgad, escalation: [] },
}

export function contactProfile(locality: Locality) {
  return profiles[locality.id]
}

export const nagrikPune: Source = { label: 'Nagrik', url: 'https://nagrik.in.net/pune' }
export const neerPune: Source = { label: 'Neer Vazhvu', url: 'https://www.neervazhvu.org/pune' }
