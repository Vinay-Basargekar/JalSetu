import { useEffect, useRef, useState } from 'react'
import { ArrowRight, MapPin, Search } from 'lucide-react'
import { localities } from './data'
import type { Language } from './data'
import { areaDestination, findPlaces, normalize, placeDetail, placeKey, placeName } from './searchIndex'
import type { Destination } from './searchIndex'

const copy = {
  en: { label: 'Search for a locality, ward or PIN code', placeholder: 'Locality, ward or PIN', submit: 'Show on map',
    choose: 'Choose a covered locality', matches: 'Matching places', limited: 'Showing the first 8 matches. Type more to narrow your search.',
    empty: 'No match in our Pune and Pimpri-Chinchwad index. Try a locality, a six-digit PIN or a ward such as PCMC 16.',
    hint: 'Enter all six digits or choose a PIN below.', chooseResult: 'Choose a result to show it on the map.' },
  mr: { label: 'परिसर, प्रभाग किंवा पिन कोड शोधा', placeholder: 'परिसर, प्रभाग किंवा पिन', submit: 'नकाशावर पाहा',
    choose: 'माहिती उपलब्ध असलेला परिसर निवडा', matches: 'जुळणारी ठिकाणे', limited: 'पहिले ८ पर्याय दाखवले आहेत. शोध अधिक नेमका करा.',
    empty: 'पुणे आणि पिंपरी चिंचवडच्या नोंदींमध्ये ठिकाण सापडले नाही. परिसर, सहा अंकी पिन किंवा PCMC 16 असा प्रभाग शोधा.',
    hint: 'सहा अंक लिहा किंवा खालील पिन निवडा.', chooseResult: 'नकाशावर पाहण्यासाठी पर्याय निवडा.' },
}
export function PlaceSearch({ place, language, onSelect }: {
  place: Destination; language: Language; onSelect: (place: Destination) => void
}) {
  const t = copy[language]
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [prompt, setPrompt] = useState(false)
  const list = useRef<HTMLUListElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const matches = findPlaces(query)
  const shown = matches.slice(0, 8)
  const expanded = open && !!query.trim()
  const partial = /^(?:(?:pin(?:\s*code)?|पिन(?:\s*कोड)?)\s*)?\d{1,5}$/.test(normalize(query).replace(/(\d)\s+(?=\d)/g,'$1'))
  function pick(result: Destination) {
    setQuery(''); setOpen(false); setActive(-1); setPrompt(false)
    onSelect(result)
  }
  useEffect(() => {
    if (active >= 0) list.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [active])
  const note = !matches.length ? t.empty : partial ? t.hint : prompt ? t.chooseResult : matches.length > shown.length ? t.limited : ''
  return <search className="search-block" onBlur={e => {
    if (!e.currentTarget.contains(e.relatedTarget)) { setOpen(false); setActive(-1) }
  }}>
    <form className="search-form" role="presentation" onSubmit={e => {
      e.preventDefault()
      if (!query.trim()) return pick(place)
      if (active >= 0 && shown[active]) return pick(shown[active].place)
      const first = matches[0]
      if (first && !partial && (matches.length === 1 || (first.exact &&
        (!matches[1]?.exact || (first.place.kind === 'area' && matches[1].place.kind !== 'area'))))) return pick(first.place)
      setOpen(true); setPrompt(true); input.current?.focus()
    }}>
      <label htmlFor="area-search">{t.label}</label>
      <div className="search-row">
        <Search size={20} aria-hidden="true" />
        <input ref={input} id="area-search" type="search" role="combobox" value={query} placeholder={t.placeholder}
          autoComplete="off" spellCheck={false} aria-autocomplete="list" aria-expanded={expanded && !!shown.length}
          aria-controls="place-results" aria-activedescendant={expanded && active >= 0 ? 'place-choice-'+active : undefined}
          onFocus={() => setOpen(true)} onChange={e => { setQuery(e.target.value); setOpen(true); setActive(-1); setPrompt(false) }}
          onKeyDown={e => {
            if (e.nativeEvent.isComposing) return
            if (e.key === 'Escape') { e.preventDefault(); setOpen(false); setActive(-1); return }
            if (!shown.length || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return
            e.preventDefault(); setOpen(true)
            setActive(index => e.key === 'ArrowDown' ? (index + 1) % shown.length : (index <= 0 ? shown.length-1 : index-1))
          }} />
        <div className="locality-picker"><MapPin size={15} aria-hidden="true" />
          <label htmlFor="location-select">{t.choose}</label>
          <select id="location-select" className="location-select" value={place.kind === 'area' ? place.area.id : ''}
            onFocus={() => setOpen(false)} onChange={e => {
              const area = localities.find(a => a.id === e.target.value)
              if (area) pick(areaDestination(area))
            }}>
            {place.kind !== 'area' && <option value="" disabled>{placeName(place,language)}</option>}
            {localities.map(area => <option value={area.id} key={area.id}>{area.name[language]} · {area.authority}</option>)}
          </select>
        </div>
      </div>
      <button type="submit" className="search-button">{t.submit}<ArrowRight size={17} aria-hidden="true" /></button>
      <div className="search-results" hidden={!expanded}>
        <ul id="place-results" ref={list} role="listbox" aria-label={t.matches} hidden={!shown.length}>
          {shown.map(({ place: result }, i) => <li id={'place-choice-'+i} key={result.kind+placeKey(result)}
            className="place-choice" role="option" aria-selected={i===active}
            onMouseDown={e=>e.preventDefault()} onClick={()=>pick(result)}>
            <span><strong>{placeName(result,language)}</strong><small>{placeDetail(result,language)}</small></span>
            <ArrowRight size={16} aria-hidden="true" />
          </li>)}
        </ul>
        {note && <p>{note}</p>}
      </div>
    </form>
    <span className="sr-only" role="status">{expanded && (note || t.matches+' · '+matches.length)}</span>
  </search>
}
