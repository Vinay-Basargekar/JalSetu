import { useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'

type AreaTab = { id: string; label: string; content: ReactNode }

export function AreaTabs({ label, tabs }: { label: string; tabs: AreaTab[] }) {
  const [active, setActive] = useState(tabs[0].id)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])

  function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = tabs.length - 1
    let next: number
    switch (event.key) {
      case 'ArrowRight': next = index === last ? 0 : index + 1; break
      case 'ArrowLeft': next = index === 0 ? last : index - 1; break
      case 'Home': next = 0; break
      case 'End': next = last; break
      default: return
    }
    event.preventDefault()
    setActive(tabs[next].id)
    buttons.current[next]?.focus()
  }

  return <>
    <div className="area-tabs" role="tablist" aria-label={label}>
      {tabs.map((tab, index) => <button
        type="button" role="tab" id={'area-tab-' + tab.id} key={tab.id}
        aria-selected={active === tab.id} aria-controls={'area-panel-' + tab.id}
        tabIndex={active === tab.id ? 0 : -1}
        ref={(node) => { buttons.current[index] = node }}
        onClick={() => setActive(tab.id)} onKeyDown={(event) => move(event, index)}
      >{tab.label}</button>)}
    </div>
    {tabs.map((tab) => <div className="area-tab-panel" key={tab.id}
      id={'area-panel-' + tab.id} role="tabpanel" aria-labelledby={'area-tab-' + tab.id}
      hidden={active !== tab.id}
    >{tab.content}</div>)}
  </>
}
