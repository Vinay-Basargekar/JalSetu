import { localities } from './data'
import type { Authority, Language, Locality } from './data'
import postalIndex from './postalIndex.json'
import wardNames from './wardNames.json'
import { wardName } from './wards'
import type { Ward } from './wards'

export const postalSource = {
  label: 'Department of Posts · PIN boundaries',
  url: 'https://www.data.gov.in/catalog/all-india-pincode-boundary-geo-json',
}
export type PostalArea = (typeof postalIndex)[number]
export type Destination =
  | { kind: 'area'; area: Locality }
  | { kind: 'ward'; ward: Ward }
  | { kind: 'pin'; pin: PostalArea }

export const wards: Ward[] = Object.keys(wardNames).map(id => {
  const [authority, number] = id.split('-')
  return { id, authority: authority as Authority, number: Number(number) }
})
export const postalAreas: PostalArea[] = postalIndex
export const areaDestination = (area: Locality): Destination => ({ kind: 'area', area })
export const wardDestination = (ward: Ward): Destination => ({ kind: 'ward', ward })
export const pinDestination = (pin: PostalArea): Destination => ({ kind: 'pin', pin })

export function placeKey(place: Destination) {
  if (place.kind === 'area') return place.area.id
  if (place.kind === 'ward') return place.ward.id
  return place.pin.code
}
export function placeName(place: Destination, lang: Language) {
  if (place.kind === 'area') return place.area.name[lang]
  if (place.kind === 'ward') return place.ward.authority + ' · ' + wardName(place.ward, lang)
  return (lang === 'mr' ? 'पिन ' : 'PIN ') + place.pin.code
}
export function wardLocalityNames(ward: Ward, lang: Language) {
  const names = wardNames[ward.id as keyof typeof wardNames]
  return names?.[lang] ?? ''
}
export function placeDetail(place: Destination, lang: Language) {
  if (place.kind === 'area') {
    const pin = postalAreas.find(p => p.localities.includes(place.area.id))
    return [place.area.authority, pin?.code].filter(Boolean).join(' · ')
  }
  if (place.kind === 'ward') return wardLocalityNames(place.ward, lang) || (lang === 'en' ? 'Electoral ward' : 'निवडणूक प्रभाग')
  return place.pin.offices.join(', ')
}
export function fromUrl(params: URLSearchParams): Destination {
  const pin = postalAreas.find(p => p.code === params.get('pin'))
  if (pin) return pinDestination(pin)
  const ward = wards.find(w => w.id === params.get('ward'))
  if (ward) return wardDestination(ward)
  return areaDestination(localities.find(a => a.id === params.get('area')) ?? localities[0])
}
export function normalize(text: string) {
  return text.normalize('NFC').toLowerCase().replace(/[०-९]/g, d => String(d.charCodeAt(0) - 2406))
    .replace(/[^\p{L}\p{M}\d]+/gu, ' ').trim().replace(/\s+/g, ' ')
}
// Office names also match in the local script. PIN values and geometry come from the postal index.
const localOfficeNames: Record<string, string> = {
  '412101':'देहू रोड कॅन्टोन्मेंट देहूरोड', '411057':'हिंजवडी हिंजवाडी', '411033':'चिंचवडगाव चिंचवड गाव',
  '411034':'कासारवाडी', '411035':'आकुर्डी', '411017':'पिंपरी कॉलनी', '411062':'रुपीनगर',
  '411001':'पुणे', '411003':'खडकी', '411007':'गणेशखिंड', '411012':'दापोडी',
  '411019':'चिंचवड पूर्व', '411061':'पिंपळे गुरव', '411070':'मोशी', '412105':'आळंदी देवाची', '412109':'देहू',
}
const candidates = [
  ...localities.map(area => ({ place: areaDestination(area), names: [area.name.en, area.name.mr, ...area.aliases], extra: [area.authority, ...postalAreas.filter(p=>p.localities.includes(area.id)).map(p=>p.code)] })),
  ...wards.map(ward => ({ place: wardDestination(ward), names: [ward.id, 'ward '+ward.number, 'prabhag '+ward.number, 'प्रभाग '+ward.number,
    ...(['en','mr'] as const).flatMap(lang => wardLocalityNames(ward,lang).split(' - ').filter(Boolean))],
    extra: [ward.authority, 'ward prabhag प्रभाग', String(ward.number)] })),
  ...postalAreas.map(pin => ({ place: pinDestination(pin), names: [pin.code, ...pin.offices, localOfficeNames[pin.code] ?? ''].filter(Boolean), extra: ['pin pincode पिन', pin.code] })),
].map(entry => ({ place: entry.place, names: entry.names.map(normalize), text: normalize([...entry.names,...entry.extra].join(' ')) }))

export function findPlaces(input: string) {
  const q = normalize(input).replace(/^(?:pin(?:\s*code)?|पिन(?:\s*कोड)?)\s*(?=\d)/,'')
  if (!q) return []
  const digits = /^[\d ]+$/.test(q) ? q.replace(/ /g,'') : ''
  if (digits) return postalAreas.filter(p => p.code.startsWith(digits)).map(pin => ({ place: pinDestination(pin), exact: pin.code === digits }))
  const tokens = q.split(' ')
  const ranked = candidates.flatMap(entry => {
    const exact = entry.names.includes(q)
    const words = entry.text.split(' ')
    if (!tokens.every(token => words.some(word => /^\d+$/.test(token) ? word === token : word.startsWith(token)))) return []
    const prefix = entry.names.some(name => name.startsWith(q))
    const score = (exact ? 0 : prefix ? 4 : 8) + (entry.place.kind === 'area' ? 0 : 1)
    return [{ place: entry.place, exact, score }]
  })
  return ranked.sort((a,b) => a.score - b.score)
}
