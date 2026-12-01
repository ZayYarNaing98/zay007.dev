import { useEffect, useRef } from 'react'

// Hero: a mystic "spell circle" of glowing rings whose runes are code glyphs.
// Each layer is a flat disc tilted in 3D. An orthographic view of a plane is
// an affine map, so every layer is drawn in its own 2D coordinates through
// ctx.setTransform. No WebGL, no deps. Layers sit at different depths along
// the disc's normal, so they shift against each other as the pointer tilts
// the circle. Sparks fly off the outer ring in the direction it spins.

const GLYPHS = ['{ }', '</>', '=>', '&&', '$', 'λ', 'git', '::', '++', '!==', '#!', '||', '[ ]', '~/']
const BASE_PITCH = 0.5 // how far the disc leans back, radians
const BASE_YAW = -0.42
const DRAW_IN = 1.6 // seconds for the rings to draw themselves on load

interface Theme {
  purple: string
  deep: string
  gold: string
  core: string
  glow: number // strength of the soft halo strokes
  additive: boolean // 'lighter' blending only reads well on dark
}

const THEMES: { dark: Theme; light: Theme } = {
  dark: { purple: '192, 132, 252', deep: '124, 58, 237', gold: '251, 191, 36', core: '255, 237, 190', glow: 0.22, additive: true },
  light: { purple: '109, 40, 217', deep: '91, 33, 182', gold: '217, 119, 6', core: '180, 83, 9', glow: 0.12, additive: false },
}

interface Spark {
  a: number // position on the disc, polar
  r: number
  va: number // angular and radial speed
  vr: number
  life: number
  max: number
}

type Affine = [number, number, number, number, number, number]

export default function SpellCircle({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Kept across theme switches so the circle does not restart.
  const timeRef = useRef(0)
  const spinRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const theme = dark ? THEMES.dark : THEMES.light
    const sparks: Spark[] = []

    let width = 0
    let height = 0
    let dpr = 1
    let raf = 0
    let last = 0
    let speed = 1
    let speedTarget = 1
    let emit = 0
    const pointer = { x: 0, y: 0 }
    const eased = { x: 0, y: 0 }

    const rgba = (rgb: string, a: number) => `rgba(${rgb}, ${a})`

    // Plane basis after rotating by pitch (around X) then yaw (around Y).
    const basis = (pitch: number, yaw: number) => {
      const cp = Math.cos(pitch)
      const sp = Math.sin(pitch)
      const cw = Math.cos(yaw)
      const sw = Math.sin(yaw)
      return {
        u: [cw, 0, -sw],
        v: [sp * sw, cp, sp * cw],
        n: [cp * sw, -sp, cp * cw],
      }
    }

    // A glowing stroke: a wide faint pass, then a thin bright one.
    const glowStroke = (rgb: string, alpha: number, lw: number) => {
      ctx.strokeStyle = rgba(rgb, alpha * theme.glow)
      ctx.lineWidth = lw * 5
      ctx.stroke()
      ctx.strokeStyle = rgba(rgb, alpha)
      ctx.lineWidth = lw
      ctx.stroke()
    }

    const ring = (r: number, rgb: string, alpha: number, lw: number, progress: number, start = 0) => {
      ctx.beginPath()
      ctx.arc(0, 0, r, start, start + Math.PI * 2 * progress)
      glowStroke(rgb, alpha, lw)
    }

    // Star polygon {n/k} inscribed in radius r.
    const star = (r: number, n: number, k: number, rot: number) => {
      ctx.beginPath()
      for (let i = 0; i <= n; i++) {
        const a = rot + (i * k * Math.PI * 2) / n - Math.PI / 2
        if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
        else ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
      }
    }

    // Code glyphs set around a ring like runes, upright to the circle.
    const runeBand = (r: number, size: number, rot: number, rgb: string, alpha: number, progress: number, offset: number) => {
      const count = Math.max(8, Math.floor((Math.PI * 2 * r) / (size * 3.1)))
      ctx.font = `600 ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (let i = 0; i < count; i++) {
        if (i / count > progress) break
        const a = rot + (i / count) * Math.PI * 2
        ctx.save()
        ctx.rotate(a)
        ctx.translate(0, -r)
        ctx.fillStyle = rgba(rgb, alpha * theme.glow * 1.6)
        ctx.fillText(GLYPHS[(i + offset) % GLYPHS.length], 0, 0.5)
        ctx.fillStyle = rgba(rgb, alpha)
        ctx.fillText(GLYPHS[(i + offset) % GLYPHS.length], 0, 0)
        ctx.restore()
      }
    }

    const ticks = (r: number, len: number, count: number, rot: number, rgb: string, alpha: number, progress: number) => {
      ctx.beginPath()
      for (let i = 0; i < count * progress; i++) {
        const a = rot + (i / count) * Math.PI * 2
        const l = i % 5 === 0 ? len * 1.8 : len
        ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r)
        ctx.lineTo(Math.cos(a) * (r - l), Math.sin(a) * (r - l))
      }
      glowStroke(rgb, alpha, 1)
    }

    const render = () => {
      const t = timeRef.current
      const spin = spinRef.current
      const progress = still ? 1 : Math.min(1, t / DRAW_IN)
      const p = 1 - (1 - progress) ** 3 // ease out
      const R = Math.min(width * 0.42, height * 0.46)
      const cx = width / 2
      const cy = height / 2
      const { u, v, n } = basis(BASE_PITCH + eased.y * 0.22, BASE_YAW + eased.x * 0.35)

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = theme.additive ? 'lighter' : 'source-over'
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      // Map plane coordinates of the layer at depth z onto the screen.
      const plane = (z: number): Affine => [
        u[0] * dpr, u[1] * dpr, v[0] * dpr, v[1] * dpr,
        (cx + n[0] * z) * dpr, (cy + n[1] * z) * dpr,
      ]

      // Back to front: n[2] says which way the normal points at the viewer.
      const layers = [
        { z: -R * 0.16, draw: () => {
          ring(R * 1.0, theme.deep, 0.55, 1, p, -Math.PI / 2)
          ticks(R * 0.985, R * 0.03, 120, -spin * 0.3, theme.purple, 0.5, p)
          ctx.beginPath()
          star(R * 0.93, 8, 3, -spin * 0.3)
          glowStroke(theme.deep, 0.3 * p, 1)
        } },
        { z: 0, draw: () => {
          ring(R * 0.84, theme.purple, 0.9, 1.6, p, Math.PI / 2)
          ring(R * 0.7, theme.purple, 0.75, 1.2, p, -Math.PI / 2)
          runeBand(R * 0.77, R * 0.052, spin, theme.gold, 0.95, p, 0)
          ctx.beginPath()
          star(R * 0.7, 4, 1, spin * 0.6)
          star(R * 0.7, 4, 1, spin * 0.6 + Math.PI / 4)
          glowStroke(theme.purple, 0.45 * p, 1)
        } },
        { z: R * 0.18, draw: () => {
          ring(R * 0.46, theme.gold, 0.85, 1.4, p, 0)
          runeBand(R * 0.39, R * 0.04, -spin * 1.4, theme.purple, 0.9, p, 5)
          ring(R * 0.32, theme.gold, 0.7, 1, p, Math.PI)
          ctx.beginPath()
          star(R * 0.32, 3, 1, -spin * 1.4)
          glowStroke(theme.gold, 0.7 * p, 1.2)
          // Core
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.16)
          g.addColorStop(0, rgba(theme.core, 0.9 * p))
          g.addColorStop(0.4, rgba(theme.gold, 0.35 * p))
          g.addColorStop(1, rgba(theme.gold, 0))
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(0, 0, R * 0.16, 0, Math.PI * 2)
          ctx.fill()
        } },
      ]
      if (n[2] < 0) layers.reverse()

      for (const layer of layers) {
        ctx.setTransform(...plane(layer.z))
        layer.draw()
      }

      // Sparks live on the middle layer's plane.
      ctx.setTransform(...plane(0))
      for (const s of sparks) {
        const k = s.life / s.max
        const x = Math.cos(s.a) * s.r
        const y = Math.sin(s.a) * s.r
        const tail = 0.05 + 0.05 * speed
        const px = Math.cos(s.a - s.va * tail) * (s.r - s.vr * tail)
        const py = Math.sin(s.a - s.va * tail) * (s.r - s.vr * tail)
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.lineTo(x, y)
        ctx.strokeStyle = rgba(k > 0.6 ? theme.core : theme.gold, (1 - k) * 0.95)
        ctx.lineWidth = 1.6 * (1 - k) + 0.4
        ctx.stroke()
      }
      ctx.globalCompositeOperation = 'source-over'
    }

    const spawn = (R: number) => {
      const a = Math.random() * Math.PI * 2
      sparks.push({
        a,
        r: R * (0.83 + Math.random() * 0.03),
        va: (1.2 + Math.random() * 1.6) * speed,
        vr: R * (0.25 + Math.random() * 0.55),
        life: 0,
        max: 0.45 + Math.random() * 0.6,
      })
    }

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      timeRef.current += dt
      speed += (speedTarget - speed) * 0.06
      spinRef.current += dt * 0.35 * speed
      eased.x += (pointer.x - eased.x) * 0.06
      eased.y += (pointer.y - eased.y) * 0.06

      const R = Math.min(width * 0.42, height * 0.46)
      if (timeRef.current > DRAW_IN * 0.7) {
        emit += dt * 38 * speed
        while (emit > 1 && sparks.length < 260) {
          spawn(R)
          emit--
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]
        s.life += dt
        s.a += s.va * dt
        s.r += s.vr * dt
        if (s.life >= s.max) sparks.splice(i, 1)
      }
      render()
      raf = requestAnimationFrame(frame)
    }

    // Hidden (e.g. display: none on phones) means zero size: don't animate.
    const start = () => {
      if (still || raf || document.hidden || !width) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      if (!width) stop()
      else start()
      render()
    }

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1))
      pointer.y = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1))
    }
    const onEnter = () => { speedTarget = 3 }
    const onLeave = () => { speedTarget = 1 }

    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    start()
    document.addEventListener('visibilitychange', onVisibility)
    if (!still) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      canvas.addEventListener('pointerenter', onEnter)
      canvas.addEventListener('pointerleave', onLeave)
    }

    return () => {
      stop()
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerenter', onEnter)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [dark])

  return (
    <div className="spell-circle" aria-hidden="true">
      <canvas ref={canvasRef} className="spell-canvas" />
    </div>
  )
}
