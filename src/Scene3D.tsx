import { useEffect, useRef } from 'react'

// Decorative full-page background in the hero's mystic style: two huge, faint
// sigil rings tilted in 3D, turning slowly, and gold embers rising through
// the page. Drawn on a 2D canvas (no WebGL, no deps). Each ring is a flat
// disc, so its orthographic view is an affine map set with ctx.setTransform.
// The pointer and scrolling shift the layers by depth. It pauses when the tab
// is hidden and draws one still frame under prefers-reduced-motion.

interface Ember {
  x: number // 0..1 across the viewport
  y: number // 0..1 down the viewport
  z: number // 0 = far, 1 = near
  sway: number
  phase: number
}

interface Sigil {
  x: number // centre, as a fraction of the viewport
  y: number
  size: number // radius, as a fraction of the larger viewport side
  pitch: number
  yaw: number
  dir: 1 | -1
  depth: number // how strongly it moves with pointer and scroll
}

const SIGILS: Sigil[] = [
  { x: 0.08, y: 0.78, size: 0.34, pitch: 0.95, yaw: 0.35, dir: 1, depth: 0.5 },
  { x: 0.95, y: 0.2, size: 0.26, pitch: 0.75, yaw: -0.5, dir: -1, depth: 0.3 },
]

const GLYPHS = ['{ }', '</>', '=>', '&&', '$', 'λ', 'git', '::', '++', '#!', '||', '~/']

// Small seeded PRNG so the embers start in the same places on every load.
function mulberry32(seed: number): () => number {
  let s = seed
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export default function Scene3D({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Kept across theme switches so the scene does not jump back.
  const timeRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const ringRgb = dark ? '192, 132, 252' : '124, 58, 237'
    const emberRgb = dark ? '251, 191, 36' : '217, 119, 6'
    const coreRgb = dark ? '255, 237, 190' : '180, 83, 9'
    const ringAlpha = dark ? 0.16 : 0.2

    const rand = mulberry32(11)
    const count = window.innerWidth < 640 ? 34 : 70
    const embers: Ember[] = Array.from({ length: count }, () => ({
      x: rand(),
      y: rand(),
      z: rand(),
      sway: 0.004 + rand() * 0.012,
      phase: rand() * Math.PI * 2,
    }))

    let width = 0
    let height = 0
    let dpr = 1
    let raf = 0
    let last = 0
    const pointer = { x: 0, y: 0 }
    const eased = { x: 0, y: 0 }

    const drawSigil = (s: Sigil, t: number) => {
      const R = Math.max(width, height) * s.size
      const scroll = window.scrollY
      const pitch = s.pitch + eased.y * 0.12 * s.depth + scroll * 0.0002 * s.dir
      const yaw = s.yaw + eased.x * 0.2 * s.depth
      const cp = Math.cos(pitch)
      const sp = Math.sin(pitch)
      const cw = Math.cos(yaw)
      const sw = Math.sin(yaw)
      const cx = s.x * width - eased.x * 30 * s.depth
      const cy = s.y * height - eased.y * 20 * s.depth - scroll * 0.06 * s.depth
      // Plane basis u = (cw, 0), v = (sp·sw, cp) on screen.
      ctx.setTransform(cw * dpr, 0, sp * sw * dpr, cp * dpr, cx * dpr, cy * dpr)

      const spin = t * 0.04 * s.dir
      const stroke = (alpha: number, lw: number) => {
        ctx.strokeStyle = `rgba(${ringRgb}, ${alpha * ringAlpha})`
        ctx.lineWidth = lw
        ctx.stroke()
      }

      ctx.beginPath()
      ctx.arc(0, 0, R, 0, Math.PI * 2)
      stroke(1, 1.4)
      ctx.beginPath()
      ctx.arc(0, 0, R * 0.9, 0, Math.PI * 2)
      stroke(0.8, 1)
      ctx.beginPath()
      ctx.arc(0, 0, R * 0.62, 0, Math.PI * 2)
      stroke(0.7, 1)

      // Tick marks on the outer band.
      ctx.beginPath()
      for (let i = 0; i < 96; i++) {
        const a = spin + (i / 96) * Math.PI * 2
        const l = i % 8 === 0 ? R * 0.06 : R * 0.025
        ctx.moveTo(Math.cos(a) * R, Math.sin(a) * R)
        ctx.lineTo(Math.cos(a) * (R - l), Math.sin(a) * (R - l))
      }
      stroke(0.7, 1)

      // Octagram {8/3} inside, turning the other way.
      ctx.beginPath()
      for (let i = 0; i <= 8; i++) {
        const a = -spin * 1.5 + (i * 3 * Math.PI * 2) / 8
        const x = Math.cos(a) * R * 0.88
        const y = Math.sin(a) * R * 0.88
        if (i) ctx.lineTo(x, y)
        else ctx.moveTo(x, y)
      }
      stroke(0.6, 1)

      // Code-glyph runes between the outer rings.
      const size = R * 0.042
      ctx.font = `600 ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = `rgba(${ringRgb}, ${ringAlpha * 1.1})`
      const runes = Math.floor((Math.PI * 2 * R * 0.95) / (size * 3.4))
      for (let i = 0; i < runes; i++) {
        ctx.save()
        ctx.rotate(spin + (i / runes) * Math.PI * 2)
        ctx.translate(0, -R * 0.95)
        ctx.fillText(GLYPHS[i % GLYPHS.length], 0, 0)
        ctx.restore()
      }
    }

    const render = () => {
      const t = timeRef.current
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      for (const s of SIGILS) drawSigil(s, t)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (dark) ctx.globalCompositeOperation = 'lighter'
      for (const e of embers) {
        const near = 0.35 + e.z * 0.65
        const x = (e.x + Math.sin(t * 0.6 + e.phase) * e.sway) * width - eased.x * 26 * e.z
        const y = e.y * height - eased.y * 16 * e.z
        const flicker = 0.65 + 0.35 * Math.sin(t * 3 + e.phase * 3)
        const alpha = (dark ? 0.75 : 0.55) * near * flicker
        const r = 0.6 + e.z * 1.8
        ctx.fillStyle = `rgba(${emberRgb}, ${alpha * 0.18})`
        ctx.beginPath()
        ctx.arc(x, y, r * 4, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = `rgba(${e.z > 0.7 ? coreRgb : emberRgb}, ${alpha})`
        ctx.beginPath()
        ctx.arc(x, y, r, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalCompositeOperation = 'source-over'
    }

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      timeRef.current += dt
      eased.x += (pointer.x - eased.x) * 0.05
      eased.y += (pointer.y - eased.y) * 0.05
      for (const e of embers) {
        // Nearer embers rise faster; they wrap round from the top.
        e.y -= dt * (0.012 + e.z * 0.03)
        if (e.y < -0.03) {
          e.y = 1.03
          e.x = Math.random()
        }
      }
      render()
      raf = requestAnimationFrame(frame)
    }

    const start = () => {
      if (still || raf || document.hidden) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      render()
    }

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / width) * 2 - 1
      pointer.y = (e.clientY / height) * 2 - 1
    }

    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }

    resize()
    start()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)
    if (!still) window.addEventListener('pointermove', onPointerMove, { passive: true })

    return () => {
      stop()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [dark])

  return <canvas ref={canvasRef} className="scene-3d" aria-hidden="true" />
}
