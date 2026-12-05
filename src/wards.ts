import type { FeatureCollection, MultiPolygon, Polygon } from 'geojson'
import { localities } from './data'
import type { Authority, Language } from './data'

export interface Ward {
  id: string
  authority: Authority
  number: number
}

export type WardBoundaries = FeatureCollection<Polygon | MultiPolygon, Ward>

export const wardSources = {
  PMC: {
    label: 'Parisar / OpenCity',
    url: 'https://data.opencity.in/dataset/pune-wards-info/resource/2badcc86-489c-4b7e-b7dd-a273ef01b798',
  },
  PCMC: {
    label: 'PCMC',
    url: 'https://www.pcmcindia.gov.in/marathi/pdf/Finalantimmap2025WardMap/Final_PCMC_ALL_WARD-28-SEP-2025.pdf',
  },
}

export const wardGeometrySource = {
  label: 'Nagrik',
  url: 'https://nagrik.in.net/pune/sources',
}

// Point-in-polygon match of each existing map pin. Service assignments are
// independent and come from the water directories in data.ts.
const localityWards: Record<string, string> = {
  wakad: 'PCMC-25',
  tathawade: 'PCMC-25',
  punawale: 'PCMC-25',
  dhayari: 'PMC-34',
  ravet: 'PCMC-16',
  thergaon: 'PCMC-24',
  'pimple-saudagar': 'PCMC-28',
  kalewadi: 'PCMC-27',
  chikhali: 'PCMC-2',
}

export function wardForLocality(localityId: string) {
  return localityWards[localityId]
}

export function localitiesInWard(ward: Ward) {
  return localities.filter(({ id }) => wardForLocality(id) === ward.id)
}

export function wardName(ward: Ward, language: Language) {
  const number = new Intl.NumberFormat(language === 'mr' ? 'mr-IN' : 'en-IN').format(ward.number)
  return language === 'mr' ? 'प्रभाग ' + number : 'Ward ' + number
}
