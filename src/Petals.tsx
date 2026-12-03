import { useEffect, useRef } from 'react'

// Anime theme background: cherry blossom petals drifting across the page on a
// 2D canvas. The pointer works as a light wind. Like Scene3D, it pauses when
// the tab is hidden and draws one still frame under prefers-reduced-motion.

interface Petal {
  x: number // 0..1 across the viewport
  y: number // 0..1 down the viewport
  z: number // 0 = far, 1 = near
  angle: number
  turn: number // spin speed, radians per second
  phase: number
}

const newPetal = (): Petal => ({
  x: Math.random(),
  y: Math.random(),
  z: Math.random(),
  angle: Math.random() * Math.PI * 2,
  turn: (Math.random() - 0.5) * 1.6,
  phase: Math.random() * Math.PI * 2,
})

export default function Petals({ dark }: { dark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const [face, fold] = dark ? ['#ffb3d0', '#e77fa8'] : ['#ff9cc0', '#e8648f']
    const petals = Array.from({ length: window.innerWidth < 640 ? 22 : 48 }, newPetal)

    let width = 0
    let height = 0
    let raf = 0
    let last = 0
    let time = 0
    let wind = 0
    let windTarget = 0

    const render = () => {
      const dpr = canvas.width / width
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      for (const p of petals) {
        const s = 4 + p.z * 7
        // Squash one axis as the petal tumbles, and show its darker back.
        const tumble = Math.cos(time * 1.3 + p.phase)
        ctx.save()
        ctx.translate(p.x * width + Math.sin(time * 0.8 + p.phase) * 18 * p.z, p.y * height)
        ctx.rotate(p.angle)
        ctx.scale(1, 0.35 + Math.abs(tumble) * 0.65)
        ctx.globalAlpha = 0.35 + p.z * 0.55
        ctx.fillStyle = tumble > 0 ? face : fold
        // A petal: a pointed base and a notched tip.
        ctx.beginPath()
        ctx.moveTo(-s, 0)
        ctx.bezierCurveTo(-s * 0.4, -s * 0.9, s * 0.7, -s * 0.8, s, -s * 0.22)
        ctx.lineTo(s * 0.72, 0)
        ctx.lineTo(s, s * 0.22)
        ctx.bezierCurveTo(s * 0.7, s * 0.8, -s * 0.4, s * 0.9, -s, 0)
        ctx.fill()
        ctx.restore()
      }
    }

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      time += dt
      wind += (windTarget - wind) * 0.03
      for (const p of petals) {
        const near = 0.4 + p.z * 0.6
        p.x -= dt * (0.025 - wind * 0.04) * near
        p.y += dt * 0.05 * near
        p.angle += p.turn * dt
        if (p.y > 1.04) {
          p.y = -0.04
          p.x = Math.random() * 1.2
        }
        if (p.x < -0.05) p.x = 1.05
        else if (p.x > 1.25) p.x = -0.04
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
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      render()
    }
    const onPointerMove = (e: PointerEvent) => {
      windTarget = (e.clientX / width) * 2 - 1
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
