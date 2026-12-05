import offices from './pmcWardOffices.json'
import type { Ward } from './wards'

export const pmcWardOfficeSource = {
  label: 'PMC ward offices directory',
  url: 'https://webadmin.pmc.gov.in/api/ward/ward_offices?lang=en',
}

export const pmcWardOfficeCheckedOn = '2026-12-05'

export function officeForWard(ward: Ward) {
  if (ward.authority !== 'PMC') return undefined
  return offices.find(office => office.wardIds.includes(ward.id))
}
