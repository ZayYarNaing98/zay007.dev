import { useSyncExternalStore } from 'react'

// Two independent choices live on <html>: data-style (which look) and
// data-theme (dark or light). An inline script in index.html sets both before
// first paint (saved choice, else the default), so these hooks only read them
// back and keep them in sync.
export type Style = 'mystic' | 'anime' | 'spider' | 'alien' | 'doomsday' | 'bat' | 'banana' | 'frost'

/** The looks on offer, in picker order. The first one is the default. */
export const STYLES: { id: Style; label: string; swatch: [string, string] }[] = [
  { id: 'mystic', label: 'Mystic', swatch: ['#7c3aed', '#fbbf24'] },
  { id: 'anime', label: 'Anime', swatch: ['#ff8fb8', '#4b2a78'] },
  { id: 'spider', label: 'Spider', swatch: ['#e8323c', '#2f5fd6'] },
  { id: 'alien', label: 'Alien', swatch: ['#7dff3a', '#161c18'] },
  { id: 'doomsday', label: 'Doomsday', swatch: ['#14b985', '#e4be7c'] },
  { id: 'bat', label: 'Bat', swatch: ['#17181c', '#f5c518'] },
  { id: 'banana', label: 'Banana', swatch: ['#ffdb3a', '#2f6fd0'] },
  { id: 'frost', label: 'Frost', swatch: ['#c4ecfb', '#2a6f98'] },
]

const THEME_KEY = 'theme'
const STYLE_KEY = 'style'
const listeners = new Set<() => void>()
const root = () => document.documentElement

function saved(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Storage blocked: the choice still applies for this visit.
  }
}

// Browser bar colours: the top of the page's sky (same values in index.html).
const BAR: Record<Style, { dark: string; light: string }> = {
  mystic: { dark: '#150729', light: '#f2eafb' },
  anime: { dark: '#10132e', light: '#8fd0f5' },
  spider: { dark: '#0a1130', light: '#b9d6ff' },
  alien: { dark: '#050b07', light: '#e9f7e6' },
  doomsday: { dark: '#04100e', light: '#e5f1e9' },
  bat: { dark: '#08090c', light: '#d4d7dc' },
  banana: { dark: '#121d3b', light: '#fff7d1' },
  frost: { dark: '#071722', light: '#dff0f8' },
}

// Browser tab icon (same rule in index.html).
const iconFor = (style: Style) => (style === 'mystic' ? '/favicon.svg' : `/favicons/${style}.svg`)

const isDark = () => root().getAttribute('data-theme') !== 'light'
const getStyle = (): Style => STYLES.find(s => s.id === root().getAttribute('data-style'))?.id ?? 'mystic'

function apply(style: Style, dark: boolean) {
  root().setAttribute('data-style', style)
  root().setAttribute('data-theme', dark ? 'dark' : 'light')
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[style][dark ? 'dark' : 'light'])
  document.querySelector('link[rel="icon"]')?.setAttribute('href', iconFor(style))
  listeners.forEach(notify => notify())
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  // Follow live system changes until the visitor picks dark or light themselves.
  const query = window.matchMedia('(prefers-color-scheme: light)')
  const onSystemChange = () => {
    const choice = saved(THEME_KEY)
    if (choice !== 'light' && choice !== 'dark') apply(getStyle(), !query.matches)
  }
  query.addEventListener('change', onSystemChange)
  return () => {
    listeners.delete(notify)
    query.removeEventListener('change', onSystemChange)
  }
}

export function useDarkTheme(): [boolean, () => void] {
  // The pre-rendered HTML is dark; React re-renders after hydration if not.
  const dark = useSyncExternalStore(subscribe, isDark, () => true)
  const toggle = () => {
    const next = !isDark()
    save(THEME_KEY, next ? 'dark' : 'light')
    apply(getStyle(), next)
  }
  return [dark, toggle]
}

export function useStyle(): [Style, (style: Style) => void] {
  // The pre-rendered HTML is the default look.
  const style = useSyncExternalStore<Style>(subscribe, getStyle, () => 'mystic')
  const choose = (next: Style) => {
    save(STYLE_KEY, next)
    apply(next, isDark())
  }
  return [style, choose]
}
