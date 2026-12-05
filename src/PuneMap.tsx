import { useEffect, useRef, useState } from 'react'
import { ArrowDown, Droplet, LocateFixed, Map as MapIcon, MapPin, Maximize, Minus, Plus } from 'lucide-react'
import type { FeatureCollection, Polygon, MultiPolygon } from 'geojson'
import type { PostalArea } from './searchIndex'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { localities, words, works } from './data'
import type { Language, Locality } from './data'
import { wardForLocality, wardName } from './wards'
import type { Ward, WardBoundaries } from './wards'

const bounds = L.latLngBounds([18.385, 73.70], [18.73, 74.03])
const wardColours = {
  PCMC: ['#b393cf', '#a5afe1', '#d7a1bf', '#b7a0d7'],
  PMC: ['#80c8b9', '#9fd1b0', '#a8cf86', '#d7c68b', '#d5ad8f', '#8ec8cf'],
}
const wardOutlines = {
  PCMC: ['#724495', '#405e9a', '#9a4f77', '#76519d'],
  PMC: ['#238574', '#438d67', '#5a872b', '#927927', '#a06141', '#367f91'],
}
function wardColour(ward: Ward) {
  const palette = wardColours[ward.authority]
  return palette[Math.floor((ward.number - 1) / 7) % palette.length]
}
function wardOutline(ward: Ward) {
  const palette = wardOutlines[ward.authority]
  return palette[Math.floor((ward.number - 1) / 7) % palette.length]
}
const positions: Record<string, L.LatLngTuple> = {
  wakad: [18.59934, 73.76249],
  tathawade: [18.61540, 73.75019],
  punawale: [18.63829, 73.74619],
  dhayari: [18.43740, 73.81904],
  ravet: [18.64327, 73.74506],
  thergaon: [18.60928, 73.77294],
  'pimple-saudagar': [18.59816, 73.79777],
  kalewadi: [18.60697, 73.78354],
  chikhali: [18.66441, 73.81780],
}
function focusLocality(view: L.Map, position: L.LatLngTuple) {
  view.setView(position, Math.max(view.getZoom(), 13), { animate: false })
}

const labels = {
  map: words('Pune and Pimpri-Chinchwad map', 'पुणे आणि पिंपरी चिंचवडचा नकाशा'),
  heading: words('Area map', 'परिसराचा नकाशा'),
  details: words('Area details', 'परिसराची माहिती'),
  reset: words('Show all areas', 'सर्व परिसर दाखवा'),
  selected: words('Selected on map', 'नकाशावर निवडलेले'),
  chooseLocality: words('Choose a locality', 'परिसर निवडा'),
  choosePlaceholder: words('Select a locality', 'परिसर निवडा'),
  help: words('Use the zoom controls or choose a locality or ward below. Map pins show approximate locations.', 'झूम नियंत्रण वापरा किंवा खाली परिसर किंवा प्रभाग निवडा. नकाशावरील खुणा अंदाजे ठिकाणे दाखवतात.'),
  wards: words('Wards', 'प्रभाग'),
  wardPicker: words('Find an electoral ward', 'निवडणूक प्रभाग शोधा'),
  wardPlaceholder: words('Select a ward', 'प्रभाग निवडा'),
  coverage: words('Electoral wards', 'निवडणूक प्रभाग'),
  wardYear: words('2025 boundaries · colours identify wards, not water status', '२०२५ सीमा · रंग प्रभाग ओळखण्यासाठी आहेत; पाणीपुरवठ्याची स्थिती नाही'),
  loadingWards: words('Loading ward boundaries…', 'प्रभाग सीमा लोड होत आहेत…'),
  wardError: words('Ward boundaries could not load.', 'प्रभाग सीमा लोड होऊ शकल्या नाहीत.'),
  retry: words('Retry', 'पुन्हा प्रयत्न करा'),
  localities: words('Localities', 'परिसर'),
  works: words('Water works', 'पाणीपुरवठ्याची कामे'),
  layer: words('Map layer', 'नकाशाचा थर'),
  centre: words('Centre selected area', 'निवडलेला परिसर मध्यभागी आणा'),
  localityLegend: words('Covered locality', 'माहिती उपलब्ध असलेला परिसर'),
  worksLegend: words('Records per locality', 'परिसरातील नोंदींची संख्या'),
  locations: words('Approximate locations', 'अंदाजे ठिकाणे'),
  zoomIn: words('Zoom in', 'नकाशा मोठा करा'),
  zoomOut: words('Zoom out', 'नकाशा लहान करा'),
  unavailable: words('The background map could not load. Choose a pin or select an area above.', 'पार्श्वभूमीचा नकाशा लोड झाला नाही. खूण किंवा वरील परिसर निवडा.'),
}

export type MapMode = 'wards' | 'localities' | 'works'
type PostalShapes = FeatureCollection<Polygon | MultiPolygon, { code: string }>

export function PuneMap({ locality, language, onSelect, ward, onWardSelect, postal, mode, onModeChange, locateRequest }: {
  postal: PostalArea | null
  mode: MapMode
  onModeChange: (mode: MapMode) => void
  locateRequest: number
  locality: Locality
  language: Language
  onSelect: (area: Locality) => void
  ward: Ward | null
  onWardSelect: (ward: Ward | null) => void
}) {
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map>(null)
  const pins = useRef(new Map<string, { marker: L.Marker; button: HTMLButtonElement }>())
  const select = useRef(onSelect)
  const [postalData, setPostalData] = useState<PostalShapes | null>(null)
  const [postalError, setPostalError] = useState(false)
  const [postalRetry, setPostalRetry] = useState(0)
  const postalLayer = useRef<L.GeoJSON | null>(null)
  const [wardData, setWardData] = useState<WardBoundaries | null>(null)
  const [wardError, setWardError] = useState(false)
  const [wardRequest, setWardRequest] = useState(0)
  const wardPaths = useRef(new Map<string, L.Path>())

  const highlightedWardId = ward?.id ?? (postal ? undefined : wardForLocality(locality.id))
  const wardSelect = useRef(onWardSelect)

  function changeMode(next: typeof mode) {
    onModeChange(next)
  }
  const [backgroundUnavailable, setBackgroundUnavailable] = useState(false)

  useEffect(() => {
    select.current = onSelect
    wardSelect.current = onWardSelect
  }, [onSelect, onWardSelect])

  useEffect(() => {
    if (mode !== 'wards' || wardData) return
    const request = new AbortController()
    fetch('/maps/electoral-wards-2025.geojson', { signal: request.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(labels.wardError.en)
        const data = await response.json() as WardBoundaries
        if (!request.signal.aborted) setWardData(data)
      })
      .catch(() => {
        if (!request.signal.aborted) setWardError(true)
      })
    return () => request.abort()
  }, [mode, wardData, wardRequest])

  useEffect(() => {
    if (!container.current) return
    const view = L.map(container.current, {
      zoomControl: false,
      scrollWheelZoom: false,
      dragging: !window.matchMedia('(pointer: coarse)').matches,
      zoomSnap: 0.5,
      minZoom: 9,
      maxZoom: 16,
      zoomAnimation: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    }).fitBounds(bounds, { animate: false })
    view.attributionControl.setPrefix(false)
    L.control.scale({ imperial: false, position: 'bottomright' }).addTo(view)
    map.current = view

    let hasLoadedTile = false
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    })
      .on('tileload', () => {
        hasLoadedTile = true
        setBackgroundUnavailable(false)
      })
      .on('tileerror', () => {
        if (!hasLoadedTile) setBackgroundUnavailable(true)
      })
      .addTo(view)

    for (const area of localities) {
      const position = positions[area.id]
      if (!position) continue
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'map-pin'
      const name = document.createElement('span')
      name.className = 'map-pin-label'
      const count = document.createElement('span')
      count.className = 'map-pin-count'
      count.setAttribute('aria-hidden', 'true')
      button.append(name, count)
      button.addEventListener('click', (event) => {
        event.stopPropagation()
        focusLocality(view, position)
        select.current(area)
      })
      const marker = L.marker(position, {
        interactive: false,
        keyboard: false,
        icon: L.divIcon({ className: 'map-marker', html: button, iconSize: [44, 44], iconAnchor: [22, 22] }),
      }).addTo(view)
      pins.current.set(area.id, { marker, button })
    }

    const resize = new ResizeObserver(() => {
      view.invalidateSize({ animate: false, pan: false })
    })
    resize.observe(container.current)
    const activePins = pins.current
    return () => {
      resize.disconnect()
      view.remove()
      activePins.clear()
      map.current = null
    }
  }, [])

  useEffect(() => {
    for (const area of localities) {
      const pin = pins.current.get(area.id)
      if (!pin) continue
      const name = area.name[language]
      const selected = !postal && !ward && area.id === locality.id
      const count = works.filter((work) => work.localities.includes(area.id)).length
      const workMode = mode === 'works'
      const renderedCount = new Intl.NumberFormat(language === 'en' ? 'en-IN' : 'mr-IN').format(count)
      const wardMode = mode === 'wards' && wardData !== null
      pin.button.hidden = workMode ? count === 0 : wardMode && (!selected || ward !== null)
      pin.button.dataset.mode = mode
      pin.button.setAttribute('aria-label', workMode ? name + ' · ' + labels.worksLegend[language] + ' ' + renderedCount : name)
      if (pin.button.lastElementChild) pin.button.lastElementChild.textContent = workMode ? renderedCount : ''
      pin.button.setAttribute('aria-pressed', String(selected))
      pin.button.title = name
      if (pin.button.firstElementChild) pin.button.firstElementChild.textContent = name
      pin.marker.setZIndexOffset(selected ? 1000 : 0)
    }
  }, [language, locality.id, mode, ward, postal, wardData])

  useEffect(() => {
    if (postal || ward || (!locateRequest && !new URLSearchParams(window.location.search).has('area'))) return
    const view = map.current
    const position = positions[locality.id]
    if (view && position) focusLocality(view, position)
  }, [locality.id, locateRequest, postal, ward])

  useEffect(() => {
    if (!postal || postalData) return
    const controller = new AbortController()
    setPostalError(false)
    fetch('/maps/postal-areas.geojson', { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error('Postal layer unavailable')
      const data: PostalShapes = await response.json()
      if (!controller.signal.aborted) setPostalData(data)
    }).catch(() => { if (!controller.signal.aborted) setPostalError(true) })
    return () => controller.abort()
  }, [postal, postalData, postalRetry])

  useEffect(() => {
    const view = map.current
    if (!view || mode !== 'wards' || !wardData) return
    const paths = wardPaths.current
    const layer = L.geoJSON<Ward>(wardData, {
      onEachFeature(feature, shape) {
        if (!(shape instanceof L.Path)) return
        const properties = feature.properties
        paths.set(properties.id, shape)
        shape.bindTooltip(new Intl.NumberFormat(language === 'mr' ? 'mr-IN' : 'en-IN').format(properties.number), {
          permanent: true, direction: 'center', className: 'ward-number-label', interactive: false,
        })
        shape.bindPopup(properties.authority + ' · ' + wardName(properties, language))
        shape.on('click', () => wardSelect.current(properties))
      },
    }).addTo(view)
    return () => {
      layer.remove()
      paths.clear()
    }
  }, [mode, wardData, language])

  useEffect(() => {
    if (mode !== 'wards' || !wardData) return
    for (const { properties } of wardData.features) {
      const path = wardPaths.current.get(properties.id)
      if (!path) continue
      const active = properties.id === highlightedWardId
      const colour = wardColour(properties)
      path.setStyle({
        color: active ? '#07574e' : wardOutline(properties),
        weight: active ? 3.5 : 1.65,
        fillColor: colour,
        fillOpacity: active ? .76 : .6,
      })
      const element = path.getElement()
      element?.setAttribute('data-ward', properties.id)
      element?.setAttribute('data-highlighted', String(active))
      path.getTooltip()?.getElement()?.setAttribute('data-highlighted', String(active))
      if (active) path.bringToFront()
    }
  }, [mode, wardData, highlightedWardId, language])

  useEffect(() => {
    if (mode !== 'wards' || !ward) return
    const shape = wardPaths.current.get(ward.id)
    if (shape instanceof L.Polygon) {
      map.current?.fitBounds(shape.getBounds(), { padding: [42, 65], maxZoom: 14, animate: false })
    }
  }, [mode, ward, wardData, locateRequest])

  useEffect(() => {
    const view = map.current
    const feature = postal && postalData?.features.find(f => f.properties.code === postal.code)
    if (!view || !feature || !postal) return
    const layer = L.geoJSON(feature, { interactive: false, style: {
      className: 'postal-boundary', color: '#904616', weight: 3.5, dashArray: '8 4', fillColor: '#da9a3a', fillOpacity: .18,
    }}).addTo(view)
    postalLayer.current = layer
    view.fitBounds(layer.getBounds(), { padding: [24, 24], maxZoom: 14, animate: false })
    return () => { layer.remove(); postalLayer.current = null }
  }, [postal, postalData, locateRequest])


  return <div className="map-explorer">
    <div className="map-header">
      <h2 id="map-heading" tabIndex={-1}><MapIcon size={18} aria-hidden="true" />{labels.heading[language]}</h2>
      <div className="map-layers" role="group" aria-label={labels.layer[language]}>
        <button type="button" aria-pressed={mode === 'wards'} onClick={() => changeMode('wards')}>
          {labels.wards[language]}
        </button>
        <button type="button" aria-pressed={mode === 'localities'} onClick={() => changeMode('localities')}>
          <MapPin size={16} aria-hidden="true" />{labels.localities[language]}
        </button>
        <button type="button" aria-pressed={mode === 'works'} onClick={() => changeMode('works')}>
          <Droplet size={16} aria-hidden="true" />{labels.works[language]}
        </button>
      </div>
    </div>
    <div className="map-frame">
      <div ref={container} className="map-canvas" role="region" aria-label={labels.map[language]} aria-describedby="map-help" />
      <div className="map-tools">
        <button type="button" aria-label={labels.zoomIn[language]} onClick={() => map.current?.zoomIn(1, { animate: false })}><Plus size={18} aria-hidden="true" /></button>
        <button type="button" aria-label={labels.zoomOut[language]} onClick={() => map.current?.zoomOut(1, { animate: false })}><Minus size={18} aria-hidden="true" /></button>
        <button type="button" aria-label={labels.centre[language]} title={labels.centre[language]} onClick={() => {
          const view = map.current
          if (!view) return
          if (postal) {
            if (postalLayer.current) view.fitBounds(postalLayer.current.getBounds(), { padding: [24, 24], maxZoom: 14, animate: false })
          } else if (ward) {
            const path = wardPaths.current.get(ward.id)
            if (path instanceof L.Polygon) view.fitBounds(path.getBounds(), { padding: [24,24], maxZoom: 14, animate: false })
          } else focusLocality(view, positions[locality.id])
        }}><LocateFixed size={17} aria-hidden="true" /></button>
        <button type="button" aria-label={labels.reset[language]} title={labels.reset[language]} onClick={() => map.current?.fitBounds(bounds, { animate: false })}><Maximize size={17} aria-hidden="true" /></button>
      </div>
      {backgroundUnavailable && <p className="map-status" role="status">{labels.unavailable[language]}</p>}
    </div>
    <div className="map-footer">
      <div className="map-selection">
        <div><span>{labels.selected[language]}</span><strong>{postal ? postal.code : ward ? ward.authority + ' · ' + wardName(ward, language) : locality.name[language] + ' · ' + locality.authority}</strong></div>
        <a className="text-link" href="#my-area">{labels.details[language]}<ArrowDown size={15} aria-hidden="true" /></a>
      </div>
      <p id="map-help" className="map-help">{labels.help[language]}</p>
      <p className="map-compact-note">{mode === 'wards'
        ? (language === 'en' ? 'Ward colours are not water status.' : 'प्रभागांचे रंग पाणीपुरवठ्याची स्थिती दाखवत नाहीत.')
        : (language === 'en' ? 'Map pins are approximate.' : 'नकाशावरील खुणा अंदाजे आहेत.')}</p>
      {postal && <div className="postal-key" role="status"><i aria-hidden="true" />{language === 'en' ? 'Postal boundary' : 'पिनची सीमा'} · {postal.code}
        {!postalData && (postalError ? <button type="button" className="text-link" onClick={() => setPostalRetry(n => n+1)}>{language === 'en' ? 'Retry postal outline' : 'सीमा पुन्हा लोड करा'}</button> : '…')}
      </div>}
      <div className="map-legend">
        <span className={mode === 'wards' && wardData ? 'legend-ward' : mode === 'works' ? 'legend-count' : 'legend-dot'} aria-hidden="true">{mode === 'works' && '#'}</span>
        <div>{(mode === 'wards' && wardData ? labels.coverage : mode === 'works' ? labels.worksLegend : labels.localityLegend)[language]}
          <small>{(mode === 'wards' && wardData ? labels.wardYear : labels.locations)[language]}</small>
        </div>
      </div>
      <label className="map-locality-picker">
        <span>{labels.chooseLocality[language]}</span>
        <select value={!postal && !ward ? locality.id : ''} onChange={(event) => {
          const area = localities.find(item => item.id === event.target.value)
          if (area) onSelect(area)
        }}>
          {(postal || ward) && <option value="" disabled>{labels.choosePlaceholder[language]}</option>}
          {localities.map(area => <option key={area.id} value={area.id}>{area.name[language]} · {area.authority}</option>)}
        </select>
      </label>
      {mode === 'wards' && <div className="map-ward-controls">
        {wardData ? <label>
          <span>{labels.wardPicker[language]}</span>
          <select value={ward?.id ?? ''} onChange={(event) => {
            const found = wardData.features.find(({ properties }) => properties.id === event.target.value)
            onWardSelect(found?.properties ?? null)
          }}>
            <option value="">{labels.wardPlaceholder[language]}</option>
            {(['PMC', 'PCMC'] as const).map((authority) => <optgroup key={authority} label={authority}>
              {wardData.features.filter(({ properties }) => properties.authority === authority).map(({ properties }) =>
                <option key={properties.id} value={properties.id}>{authority} · {wardName(properties, language)}</option>
              )}
            </optgroup>)}
          </select>
        </label> : <div className="map-ward-message">
          <p role="status">{(wardError ? labels.wardError : labels.loadingWards)[language]}</p>
          {wardError && <button type="button" className="text-link" onClick={() => {
            setWardError(false)
            setWardRequest((request) => request + 1)
          }}>{labels.retry[language]}</button>}
        </div>}
      </div>}
    </div>
  </div>
}
