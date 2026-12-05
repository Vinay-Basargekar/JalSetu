import { ArrowRight, MapPin } from 'lucide-react'
import { localities } from './data'
import type { Language } from './data'
import { ExternalLink } from './ExternalLink'
import { AreaNotices } from './WaterToday'
import { areaDestination, placeName, pinDestination, postalSource, wardDestination, wards } from './searchIndex'
import type { Destination, PostalArea } from './searchIndex'

export function PostalPanel({pin,language,onSelect}: {pin: PostalArea; language: Language; onSelect: (place: Destination)=>void}) {
  const mr = language === 'mr'
  const areas = localities.filter(a => pin.localities.includes(a.id))
  return <section id="my-area" className="area-panel postal-panel" aria-labelledby="pin-heading">
    <p className="micro-label">{mr ? 'भारतीय डाक · टपाल क्षेत्र' : 'India Post · Postal area'}</p>
    <div className="area-heading"><h2 id="pin-heading">{placeName(pinDestination(pin),language)}</h2></div>
    <p className="area-context">{pin.offices.join(', ')}</p>
    <section className="ward-coverage">
      <h3>{mr ? 'या पिनमधील परिसरांच्या खुणा' : 'Indexed locality pins within this PIN'}</h3>
      {areas.length ? <ul className="ward-localities">{areas.map(area => <li key={area.id}>
        <button type="button" onClick={()=>onSelect(areaDestination(area))}><MapPin size={16} aria-hidden="true" />
          {area.name[language]} · {area.authority}<ArrowRight size={16} aria-hidden="true" /></button>
      </li>)}</ul> : <p className="area-context">{mr ? 'या टपाल क्षेत्रातील स्थानिक संपर्क अद्याप नोंदवलेले नाहीत.' : 'JalSetu has no indexed locality contacts inside this postal boundary yet.'}</p>}
      <p className="area-context">{mr ? 'परिसरांच्या खुणा अंदाजे आहेत. पाणीपुरवठ्याचे सेवा क्षेत्र आणि पिन सीमा वेगवेगळ्या असू शकतात.' : 'Locality pins are approximate. Water service areas can cross postal boundaries.'}</p>
    </section>
    <AreaNotices localityIds={pin.localities} language={language} />
    <h3>{mr ? 'या टपाल क्षेत्राला छेदणारे प्रभाग' : 'Electoral wards overlapping this PIN'}</h3>
    <p className="area-context">{mr ? 'पिनची सीमा नकाशावर दाखवली आहे. तुमचा नेमका प्रभाग तुमच्या पत्त्यावर अवलंबून असतो.' : 'The outline shows the postal area. Your street address determines which ward serves you.'}</p>
    {pin.wards.length ? <div className="postal-wards">{pin.wards.map(id=>{
      const ward=wards.find(w=>w.id===id)!
      return <button type="button" key={id} onClick={()=>onSelect(wardDestination(ward))}>{placeName(wardDestination(ward),language)}</button>
    })}</div> : <p className="area-context">{mr ? 'या भागात जुळणारा महापालिका प्रभाग आढळला नाही.' : 'No mapped municipal ward overlap was found.'}</p>}
    <ExternalLink source={postalSource}>{mr ? 'भारतीय डाक पिन सीमांचा स्रोत' : 'India Post boundary source'}</ExternalLink>
  </section>
}
