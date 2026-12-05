export type Language = 'en' | 'mr'
export type Localized = Record<Language, string>
export type Authority = 'PCMC' | 'PMC'

export const words = (en: string, mr: string): Localized => ({ en, mr })

export type IssueType = 'noWater' | 'lowPressure' | 'dirtyWater' | 'pipelineLeak'

// Shared by the complaint dialog and resident reports. `type` is the API's issueType value.
export const issues: { type: IssueType; label: Localized }[] = [
  { type: 'noWater', label: words('No water supply', 'पाणी येत नाही') },
  { type: 'lowPressure', label: words('Low pressure', 'पाण्याचा दाब कमी आहे') },
  { type: 'dirtyWater', label: words('Dirty water', 'गढूळ पाणी येत आहे') },
  { type: 'pipelineLeak', label: words('Pipeline leak', 'जलवाहिनीला गळती आहे') },
]

export interface Source {
  label: string
  url: string
}

export interface Engineer {
  name: Localized
  phone: string
  role?: Localized
  coverage?: Localized
}

export interface Locality {
  id: string
  name: Localized
  aliases: string[]
  postalCode?: { value: string; source: Source }
  authority: Authority
  area?: Localized
  engineer?: Engineer
  otherEngineers?: Engineer[]
}

export const directory: Source = {
  label: 'PCMC Water Supply Department',
  url: 'https://www.pcmcindia.gov.in/departments-details?Id=15',
}

export const pmcCare: Source = {
  label: 'PMC CARE',
  url: 'https://opendata.pmc.gov.in/opendata/PMCReports/PMC-CARE-Booklet.pdf#page=3',
}

export const authorities = {
  PCMC: {
    name: words('Pimpri-Chinchwad Municipal Corporation', 'पिंपरी चिंचवड महानगरपालिका'),
    helpline: '8888006666',
    helpName: 'SARATHI',
    source: directory,
    digitalChannel: 'mailto:water@pcmcindia.gov.in',
    digitalLabel: words('Email Water Supply', 'पाणीपुरवठा विभागाला ईमेल करा'),
    onlineChannels: [
      {
        url: 'https://grievance.pcmcindia.gov.in:8443/Grievance/citizen/',
        label: words('Open PCMC complaint portal', 'PCMC तक्रार पोर्टल उघडा'),
      },
      {
        url: 'https://wa.me/919922501450',
        label: words('Open PCMC WhatsApp', 'PCMC व्हॉट्सॲप उघडा'),
      },
    ],
  },
  PMC: {
    name: words('Pune Municipal Corporation', 'पुणे महानगरपालिका'),
    helpline: '18001030222',
    helpName: 'PMC CARE',
    source: pmcCare,
    digitalChannel: 'https://wa.me/919689900002',
    digitalLabel: words('Open PMC CARE WhatsApp', 'PMC CARE व्हॉट्सॲप उघडा'),
    onlineChannels: [],
  },
} satisfies Record<Authority, {
  name: Localized
  helpline: string
  helpName: string
  source: Source
  digitalChannel: string
  digitalLabel: Localized
  onlineChannels: { url: string; label: Localized }[]
}>

const kanade = {
  name: words('Jayram Kanade', 'जयराम कानडे'), phone: '9028318849',
  coverage: words('Wakad and Tathawade', 'वाकड आणि ताथवडे'),
}
const area25A = words('D Zone · Service area 25A', 'ड क्षेत्रीय कार्यालय · सेवा क्षेत्र २५ अ')

export const localities: Locality[] = [
  { id: 'wakad', name: words('Wakad', 'वाकड'), aliases: ['wakad bhagwan nagar', 'bhagwan nagar', 'भगवान नगर'], postalCode: { value: '411057', source: { label: 'Open Government Data postal reference', url: 'https://event.data.gov.in/wp-content/uploads/2016/03/Opendataapps_challenge_finalist_com.pdf#page=38' } }, authority: 'PCMC', area: area25A, engineer: kanade },
  { id: 'tathawade', name: words('Tathawade', 'ताथवडे'), aliases: ['tathwade', 'tathavade', 'jivannagar', 'jeevan nagar', 'जीवननगर'], authority: 'PCMC', area: area25A, engineer: kanade },
  { id: 'punawale', name: words('Punawale', 'पुनावळे'), aliases: ['punavale'], postalCode: { value: '411033', source: { label: 'Maharashtra Transport Department postal reference', url: 'https://transport.maharashtra.gov.in/site/upload/pdf/Know%20Your%20RTO.pdf#page=223' } }, authority: 'PCMC', area: words('D Zone · Service area 25B', 'ड क्षेत्रीय कार्यालय · सेवा क्षेत्र २५ ब'), engineer: { name: words('Amarjeet Mhaske', 'अमरजीत म्हस्के'), phone: '8669666282', coverage: words('Punawale', 'पुनावळे') } },
  { id: 'dhayari', name: words('Dhayari Gaothan', 'धायरी गावठाण'), aliases: ['dhayari', 'dhayri', 'धायरी'], postalCode: { value: '411041', source: { label: 'Income Tax Department postal reference', url: 'https://office.incometaxindia.gov.in/pune/Lists/Departmental%20News/Attachments/6/Administrative-Directory-2022-PCCIT-Charge-Pune.pdf#page=18' } }, authority: 'PMC' },
  {
    id: 'ravet', name: words('Ravet', 'रावेत'), aliases: ['rawet', 'kiwale', 'mamurdi', 'किवळे', 'मामुर्डी'], authority: 'PCMC',
    area: words('B Zone · Service areas 16B and 17B', 'ब क्षेत्रीय कार्यालय · सेवा क्षेत्रे १६ ब आणि १७ ब'),
    engineer: { name: words('Tushar Savvase', 'तुषार सव्वासे'), phone: '9175190191',
      coverage: words('16B · Ravet, Kiwale and Mamurdi', '१६ ब · रावेत, किवळे आणि मामुर्डी') },
    otherEngineers: [{ name: words('Vishal Nimbalkar', 'विशाल निंबाळकर'), phone: '9763843136',
      coverage: words('17B · Ravet Sector 29 tank area, from Gurudwara to Walhekarwadi Gaothan', '१७ ब · रावेत सेक्टर २९ टाकीचा भाग, गुरुद्वारा ते वाल्हेकरवाडी गावठाण') }],
  },
  {
    id: 'kalewadi', name: words('Kalewadi', 'काळेवाडी'), aliases: ['vijaynagar', 'vijay nagar', 'विजयनगर'], authority: 'PCMC',
    area: words('B Zone · Service area 22', 'ब क्षेत्रीय कार्यालय · सेवा क्षेत्र २२'),
    engineer: { name: words('Ankush Saijirao', 'अंकुश साईजराव'), phone: '9607953636',
      coverage: words('Kalewadi and Vijaynagar', 'काळेवाडी आणि विजयनगर') },
  },
  {
    id: 'thergaon', name: words('Thergaon', 'थेरगाव'), aliases: ['thergaon gaothan', 'jagtap nagar', 'जगतापनगर'], authority: 'PCMC',
    area: words('G Zone · Service area 23', 'ग क्षेत्रीय कार्यालय · सेवा क्षेत्र २३'),
    engineer: { name: words('Amarjeet Mhaske', 'अमरजीत म्हस्के'), phone: '8669666282',
      coverage: words('Thergaon Gaothan and Jagtap Nagar', 'थेरगाव गावठाण आणि जगतापनगर') },
  },
  {
    id: 'pimple-saudagar', name: words('Pimple Saudagar', 'पिंपळे सौदागर'),
    aliases: ['pimple soudagar', 'sudarshan nagar', 'सुदर्शननगर'], authority: 'PCMC',
    area: words('D Zone · Service area 28', 'ड क्षेत्रीय कार्यालय · सेवा क्षेत्र २८'),
    engineer: { name: words('Ankush Saijirao', 'अंकुश साईजराव'), phone: '9607953636',
      coverage: words('Pimple Saudagar and Sudarshan Nagar', 'पिंपळे सौदागर आणि सुदर्शननगर') },
  },
  {
    id: 'chikhali', name: words('Chikhali', 'चिखली'), aliases: ['chikhli', 'patil nagar', 'dharma raj nagar', 'पाटीलनगर', 'धर्मराजनगर'], authority: 'PCMC',
    area: words('F Zone · Service area 1', 'फ क्षेत्रीय कार्यालय · सेवा क्षेत्र १'),
    engineer: { name: words('Swati Gir', 'स्वाती गिर'), phone: '9011008856',
      role: words('Deputy Engineer · Water Supply', 'उपअभियंता · पाणीपुरवठा'),
      coverage: words('Chikhali, Patil Nagar and Dharmaraj Nagar', 'चिखली, पाटीलनगर आणि धर्मराजनगर') },
  },
]

export const worksIndex: Source = {
  label: 'PCMC Water Supply Work Orders',
  url: 'https://www.pcmcindia.gov.in/work-order-details?id=80',
}

export interface WaterWork {
  id: string
  localities: string[]
  title: Localized
  scope: Localized
  authority: Authority
  stage: 'tender' | 'workOrder'
  reference: string
  fiscalYear: string
  date?: string
  amount?: { rupees: number; kind: 'tenderAmount' | 'estimate' }
  source: Source
  supportingSource?: Source
}

export const works: WaterWork[] = [
  {
    id: 'pcmc-9-33-2025',
    localities: ['wakad'],
    title: words('New pipelines and valves', 'नवीन जलवाहिन्या आणि व्हॉल्व्ह'),
    scope: words('Bhagwan Nagar, Wakad', 'भगवान नगर, वाकड'),
    authority: 'PCMC',
    stage: 'workOrder',
    reference: '9/33/2025-26',
    fiscalYear: '2025–26',
    date: '2026-06-29',
    amount: { rupees: 1564011, kind: 'tenderAmount' },
    source: { label: 'PCMC work order', url: 'https://www.pcmcindia.gov.in/cms_upload/work_order/order/9a33shriganesh.pdf#page=1' },
    supportingSource: { label: 'PCMC agreement', url: 'https://www.pcmcindia.gov.in/cms_upload/work_order/agreement/9%2033%20shriganesh%20agreement.pdf#page=1' },
  },
  {
    id: 'pcmc-9-29-2025',
    localities: ['tathawade'],
    title: words('Pipeline from the Jivannagar water tank', 'जीवननगर पाण्याच्या टाकीपासून जलवाहिनी'),
    scope: words('Jivannagar, Tathawade', 'जीवननगर, ताथवडे'),
    authority: 'PCMC',
    stage: 'workOrder',
    reference: '9/29/2025-26',
    fiscalYear: '2025–26',
    amount: { rupees: 3762751, kind: 'tenderAmount' },
    source: { label: 'PCMC work order', url: 'https://www.pcmcindia.gov.in/cms_upload/work_order/order/9a29pruthvi.pdf#page=1' },
  },
  {
    id: 'pcmc-9-32-2025',
    localities: ['tathawade', 'punawale'],
    title: words('Pipeline and valve works', 'जलवाहिनी आणि व्हॉल्व्हची कामे'),
    scope: words('Shared across Tathawade and Punawale', 'ताथवडे आणि पुनावळे यांचे सामायिक काम'),
    authority: 'PCMC',
    stage: 'workOrder',
    reference: '9/32/2025-26',
    fiscalYear: '2025–26',
    amount: { rupees: 3751184, kind: 'tenderAmount' },
    source: { label: 'PCMC work order', url: 'https://www.pcmcindia.gov.in/cms_upload/work_order/order/9a32pruthvient.pdf#page=1' },
  },
  {
    id: 'pmc-water-supply-578',
    localities: ['dhayari'],
    title: words('Water line repair and replacement', 'जलवाहिनी दुरुस्ती आणि नवीन वाहिनी'),
    scope: words('Dhayari Gaothan', 'धायरी गावठाण'),
    authority: 'PMC',
    stage: 'tender',
    reference: 'PMC/WATER_SUPPLY/2025/578',
    fiscalYear: '2025–26',
    date: '2026-01-29',
    amount: { rupees: 254228, kind: 'estimate' },
    source: { label: 'PMC tender advertisement', url: 'https://nsearchives.nseindia.com/corporate/JARO2024_31012026205907_Reg_47_Covering_News_paper_add_Postal_Ballot.pdf#page=2' },
  },
  {
    id: 'pcmc-4-1-2025', localities: ['ravet'], authority: 'PCMC', stage: 'workOrder',
    title: words('Increase capacity of the main water line', 'मुख्य जलवाहिनीची क्षमता वाढवणे'),
    scope: words('Ravet · remaining pipeline and surge arrester work', 'रावेत · जलवाहिनी व सर्ज अरेस्टरची उर्वरित कामे'),
    reference: '4/1/2025-26', fiscalYear: '2025–26',
    amount: { rupees: 31360760, kind: 'tenderAmount' },
    source: { label: 'PCMC work order', url: 'https://www.pcmcindia.gov.in/cms_upload/work_order/order/4a1mangaldas.pdf#page=1' },
  },
  {
    id: 'pcmc-7-3-2025', localities: ['ravet'], authority: 'PCMC', stage: 'workOrder',
    title: words('Pumping station maintenance', 'पंपिंग स्टेशनची देखभाल'),
    scope: words('Ravet pumping station · stages 1 to 4', 'रावेत पंपिंग स्टेशन · टप्पे १ ते ४'),
    reference: '7/3/2025-26', fiscalYear: '2025–26',
    amount: { rupees: 4474148, kind: 'tenderAmount' },
    source: { label: 'PCMC work order', url: 'https://www.pcmcindia.gov.in/cms_upload/work_order/order/7a3srent.pdf#page=1' },
  },
  {
    id: 'pcmc-9-10-2025', localities: ['ravet'], authority: 'PCMC', stage: 'workOrder',
    title: words('New water lines in developing areas', 'विकसित होणाऱ्या भागांत नवीन जलवाहिन्या'),
    scope: words('Ravet elevated tank service area', 'रावेत उंच पाण्याच्या टाकीचे सेवा क्षेत्र'),
    reference: '9/10/2025-26', fiscalYear: '2025–26',
    amount: { rupees: 5969767, kind: 'tenderAmount' },
    source: { label: 'PCMC work order', url: 'https://www.pcmcindia.gov.in/cms_upload/work_order/order/9a10pruthvi.pdf#page=1' },
  },
  {
    id: 'pcmc-9-34-2025', localities: ['kalewadi'], authority: 'PCMC', stage: 'workOrder',
    title: words('Pipeline and valve installation', 'जलवाहिन्या आणि व्हॉल्व्ह बसवणे'),
    scope: words('Vijaynagar, Kalewadi', 'विजयनगर, काळेवाडी'),
    reference: '9/34/2025-26', fiscalYear: '2025–26',
    amount: { rupees: 2195218, kind: 'tenderAmount' },
    source: { label: 'PCMC work order', url: 'https://www.pcmcindia.gov.in/cms_upload/work_order/order/9a34bharate.pdf#page=1' },
  },
  {
    id: 'pcmc-9-35-2025', localities: ['kalewadi'], authority: 'PCMC', stage: 'workOrder',
    title: words('Water supply by tanker', 'टँकरद्वारे पाणीपुरवठा'),
    scope: words('Kalewadi Vijaynagar subdivision', 'काळेवाडी विजयनगर उपविभाग'),
    reference: '9/35/2025-26', fiscalYear: '2025–26', amount: { rupees: 1649950, kind: 'tenderAmount' },
    source: { label: 'PCMC work order', url: 'https://www.pcmcindia.gov.in/cms_upload/work_order/order/9a35sudarshan%20%201%20.pdf#page=1' },
  },
  {
    id: 'pcmc-5-2-2025', localities: ['chikhali'], authority: 'PCMC', stage: 'workOrder',
    title: words('Water pipeline installation in Ward 1', 'प्रभाग १ मध्ये जलवाहिनी बसवणे'),
    scope: words('Chikhali, Patil Nagar and other named areas', 'चिखली, पाटीलनगर आणि प्रभागातील इतर नमूद परिसर'),
    reference: '5/2/2025-2026', fiscalYear: '2025–26',
    amount: { rupees: 2249735, kind: 'tenderAmount' },
    source: { label: 'PCMC work order', url: 'https://www.pcmcindia.gov.in/cms_upload/work_order/order/0502WO.pdf#page=1' },
  },
]

export interface LocalNews {
  id: string
  localities: string[]
  date: string
  title: Localized
  summary: Localized
  source: Source
  illustration?: string
}

export const news: LocalNews[] = [{
  id: 'pcmc-oct-5',
  localities: ['wakad', 'tathawade', 'punawale', 'thergaon', 'pimple-saudagar'],
  illustration: '/images/water-tanker.webp',
  date: '2026-10-05',
  title: words('Housing societies call for a water supply audit', 'गृहनिर्माण संस्थांकडून पाणीपुरवठा लेखापरीक्षणाची मागणी'),
  summary: words('Housing federations asked PCMC to publish ward-level water contacts and supply schedules after residents reported irregular supply.', 'अनियमित पाणीपुरवठ्याच्या तक्रारींनंतर गृहनिर्माण संस्था संघटनांनी प्रभागनिहाय संपर्क आणि वेळापत्रक जाहीर करण्याची मागणी केली.'),
  source: {
    label: 'Free Press Journal',
    url: 'https://www.freepressjournal.in/pune/pimpri-chinchwad-water-crisis-34-housing-societies-demand-audit-as-residents-depend-on-tankers-despite-full-pavana-dam',
  },
}, {
  id: 'pmc-dhayari-tank',
  localities: ['dhayari'],
  date: '2026-05-22',
  title: words('Dhayari tank pipeline connection reported underway', 'धायरीतील टाकीला जलवाहिनी जोडण्याचे काम सुरू असल्याचे वृत्त'),
  summary: words('In May, PMC officials told Punekar News that the final connection to the Wadgaon water works was underway. The report covers parts of Dhayari along Sinhagad Road.', 'मे महिन्यात महापालिका अधिकाऱ्यांनी वडगाव जलकेंद्राशी अंतिम जोडणीचे काम सुरू असल्याचे पुणेकर न्यूजला सांगितले. हे वृत्त सिंहगड रस्त्यालगतच्या धायरीतील काही भागांबाबत आहे.'),
  source: { label: 'Punekar News', url: 'https://www.punekarnews.in/pune-long-delayed-dhayari-overhead-tank-likely-to-become-operational-soon/' },
}]

export const checkedOn = '2026-12-04'
