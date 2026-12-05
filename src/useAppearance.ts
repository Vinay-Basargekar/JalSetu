import { useEffect, useLayoutEffect, useState } from 'react'

export type Theme = 'classic' | 'nouveau' | 'minimal'
const themes: Theme[] = ['classic', 'nouveau', 'minimal']
const themeKey = 'jalsetu.theme'
const shortcutKey = 'jalsetu.themeShortcut'

function readPreference(key: string) {
  try { return localStorage.getItem(key) } catch { return null }
}
function savePreference(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch { /* Keep the selected appearance for this visit. */ }
}
function storedTheme(): Theme {
  const value = readPreference(themeKey)
  return themes.includes(value as Theme) ? value as Theme : 'classic'
}
export function useAppearance() {
  const [theme, setTheme] = useState<Theme>(storedTheme)
  const [shortcut, setShortcut] = useState(() => readPreference(shortcutKey) !== 'off')

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',
      theme === 'nouveau' ? '#4a3527' : theme === 'minimal' ? '#ffffff' : '#f5f7f6')
    savePreference(themeKey, theme === 'classic' ? null : theme)
  }, [theme])

  useEffect(() => { savePreference(shortcutKey, shortcut ? null : 'off') }, [shortcut])
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === null || event.key === themeKey) setTheme(storedTheme())
      if (event.key === null || event.key === shortcutKey) setShortcut(readPreference(shortcutKey) !== 'off')
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  useEffect(() => {
    if (!shortcut) return
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing || event.key.toLowerCase() !== 'c'
        || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      const target = event.target
      if (target instanceof HTMLElement && (target.isContentEditable
        || target.closest('input, textarea, select, [role="textbox"], dialog, [role="dialog"]'))) return
      event.preventDefault()
      setTheme(current => themes[(themes.indexOf(current) + 1) % themes.length])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shortcut])

  return { theme, setTheme, shortcut, setShortcut }
}
