import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { STYLES, type Style } from './theme'

// The theme picker: a button with a menu under it. A native <select> would let
// the browser decide where its list opens, which on phones can be far away.
export default function ThemeMenu({ style, onChoose }: { style: Style; onChoose: (style: Style) => void }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    rootRef.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus()
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const close = () => {
    setOpen(false)
    buttonRef.current?.focus()
  }

  const onMenuKey = (e: KeyboardEvent) => {
    const items = [...(rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])]
    const at = items.indexOf(document.activeElement as HTMLElement)
    const to = {
      ArrowDown: (at + 1) % items.length,
      ArrowUp: (at - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[e.key]
    if (to !== undefined) items[to].focus()
    else if (e.key === 'Escape') close()
    else if (e.key === 'Tab') {
      setOpen(false)
      return
    } else return
    e.preventDefault()
  }

  return (
    <div className="theme-menu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="theme-menu-button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Theme: ${STYLES.find((s) => s.id === style)?.label}`}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowDown') return
          e.preventDefault()
          setOpen(true)
        }}
      >
        {STYLES.find((s) => s.id === style)?.label}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m5 9 7 7 7-7" />
        </svg>
      </button>
      {open && (
        <div className="theme-menu-list" role="menu" aria-label="Theme" onKeyDown={onMenuKey}>
          {STYLES.map((s) => (
            <button
              key={s.id}
              type="button"
              role="menuitemradio"
              aria-checked={s.id === style}
              tabIndex={-1}
              onClick={() => {
                close()
                onChoose(s.id)
              }}
            >
              <span className="theme-swatch" style={{ background: `linear-gradient(135deg, ${s.swatch[0]} 50%, ${s.swatch[1]} 50%)` }} />
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
