// Spider theme: an original comic scene. A hooded hero with a visor swings
// across the city on a web line, and the skyline shifts the other way. Colours are CSS variables from
// src/spider.css, so dark (night) and light (day) share the drawing.

// Skyline: x, width and height of each building, far row then near row.
const FAR = [[-300, 60, 180], [-236, 44, 235], [-188, 70, 160], [-114, 50, 200], [-60, 50, 215], [-6, 52, 190], [50, 40, 240], [94, 56, 170], [154, 38, 220], [196, 60, 150], [262, 44, 205], [310, 54, 255], [368, 42, 185], [414, 72, 225], [490, 50, 175], [544, 46, 240], [594, 64, 165], [662, 44, 215], [710, 60, 185]]
const NEAR = [[-300, 90, 110], [-206, 64, 70], [-138, 70, 124], [-66, 60, 78], [-6, 78, 118], [78, 58, 84], [142, 84, 60], [232, 66, 92], [304, 76, 66], [386, 100, 132], [486, 60, 88], [550, 84, 120], [638, 60, 72], [702, 70, 108]]

// Arms and legs as thick lines, back to front; `end` is the glove or boot.
const LIMBS = [
  { d: 'M24 108 48 130 76 124', color: 'var(--suit-2)', end: 'M70 126 84 120' },
  { d: 'M2 62-26 78-48 66', color: 'var(--suit)', end: 'M-48 66-52 63' },
  { d: 'M22 62 24 34 2 4', color: 'var(--suit)', end: 'M2 4 0 0' },
  { d: 'M10 110-20 124-8 152', color: 'var(--suit-2)', end: 'M-10 147-5 158' },
]

/** A web spun in the top left corner of its box: spokes joined by sagging threads. */
function webPath(size: number, spokes: number, rings: number): string {
  const at = (i: number, r: number) => {
    const a = (i / spokes) * (Math.PI / 2)
    return [Math.cos(a) * r, Math.sin(a) * r]
  }
  const f = (n: number) => n.toFixed(1)
  let d = ''
  for (let i = 0; i <= spokes; i++) {
    const [x, y] = at(i, size)
    d += `M0 0L${f(x)} ${f(y)}`
  }
  for (let ring = 1; ring <= rings; ring++) {
    const r = size * (ring / (rings + 0.4)) ** 1.25
    const [sx, sy] = at(0, r)
    d += `M${f(sx)} ${f(sy)}`
    for (let i = 1; i <= spokes; i++) {
      const [cx, cy] = at(i - 0.5, r * 0.84)
      const [x, y] = at(i, r)
      d += `Q${f(cx)} ${f(cy)} ${f(x)} ${f(y)}`
    }
  }
  return d
}

const HERO_WEB = webPath(190, 6, 6)
const PAGE_WEB = webPath(400, 7, 8)

function Spider() {
  return (
    <g>
      <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M-4-2-13-8-16-1M-4 0-14-1-17 8M-4 3-12 7-13 16M-3 5-8 12-7 20M4-2 13-8 16-1M4 0 14-1 17 8M4 3 12 7 13 16M3 5 8 12 7 20" />
      <ellipse cy="7" rx="5.5" ry="8" fill="currentColor" />
      <circle cy="-3" r="4" fill="currentColor" />
    </g>
  )
}

/** Fixed page background: corner webs, and a spider on a swaying thread. */
export function SpiderBackground() {
  return (
    <div className="spider-bg" aria-hidden="true">
      <svg className="page-web" viewBox="0 0 400 400"><path d={PAGE_WEB} /></svg>
      <svg className="page-web page-web-end" viewBox="0 0 400 400"><path d={PAGE_WEB} /></svg>
      <svg className="page-spider" viewBox="-20 -300 40 330">
        <path d="M0-300V-6" fill="none" stroke="currentColor" />
        <Spider />
      </svg>
    </div>
  )
}

export default function SpiderHero() {
  return (
    <div className="spider-hero art-hero" aria-hidden="true">
      <div className="art-panel" data-tilt>
        {/* Twice as wide as the action: phones crop it to the middle. */}
        <svg viewBox="-240 0 960 460" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="sh-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--sky-1)" />
              <stop offset="1" stopColor="var(--sky-2)" />
            </linearGradient>
            <pattern id="sh-dots" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <circle cx="5" cy="5" r="2.2" fill="var(--sky-dots)" />
            </pattern>
          </defs>
          <rect x="-240" width="960" height="460" fill="url(#sh-sky)" />
          <path fill="url(#sh-dots)" d="M-240 460V150Q240 340 720 60V460Z" />
          <circle cx="330" cy="130" r="86" fill="var(--orb)" stroke="var(--ink)" strokeWidth="3" />

          <g className="sh-city-far">
          <g fill="var(--far)">
            {FAR.map(([x, w, h]) => <rect key={x} x={x} y={460 - h} width={w} height={h} />)}
            <path d="M68 222V190h4v32ZM334 207V168h4v39Z" />
          </g>
          <g className="sh-windows-far">
            {FAR.flatMap(([x, w, h], i) =>
              Array.from({ length: Math.floor((h - 20) / 18) }, (_, n) =>
                (i + n) % 3 === 0 ? null : <rect key={`${x}-${n}`} x={x + 8 + ((n * 11 + i * 7) % (w - 20))} y={460 - h + 12 + n * 18} width="6" height="8" />,
              ),
            )}
          </g>
          </g>
          <g className="sh-city">
          <g fill="var(--near)" stroke="var(--ink)" strokeWidth="3">
            {NEAR.map(([x, w, h]) => <rect key={x} x={x} y={460 - h} width={w} height={h + 10} />)}
            <path d="M16 342v-22h30v22ZM410 328v-26h34v26ZM406 302h42l-21-16Z" />
          </g>
          <g className="sh-windows">
            {NEAR.flatMap(([x, w, h], i) =>
              Array.from({ length: Math.floor((h - 14) / 22) }, (_, row) =>
                Array.from({ length: Math.floor((w - 12) / 18) }, (_, col) =>
                  (i + row * 2 + col) % 3 === 0 ? null : <rect key={`${x}-${row}-${col}`} x={x + 10 + col * 18} y={460 - h + 12 + row * 22} width="9" height="12" />,
                ),
              ),
            )}
          </g>

          </g>

          {/* The swing turns around a point above the panel. The hero is drawn
              with the gripping hand at 0,0 and flips at the end of each swing. */}
          <g className="sh-swing">
            <path d="M240-160V186" fill="none" stroke="var(--web)" strokeWidth="3.5" />
            <g transform="translate(240 184) scale(1.15)">
              <g className="sh-hero" strokeLinecap="round" strokeLinejoin="round">
                <path className="sh-trail" d="M62 62h34M74 84h44M98 106h30" />
                {LIMBS.map(({ d, color, end }) => (
                  <g key={d} fill="none">
                    <path d={d} stroke="var(--ink)" strokeWidth="19" />
                    <path d={d} stroke={color} strokeWidth="13" />
                    <path d={end} stroke="var(--ink)" strokeWidth="21" />
                    <path d={end} stroke="var(--glove)" strokeWidth="15" />
                  </g>
                ))}
                <g stroke="var(--ink)" strokeWidth="3">
                  <path fill="var(--suit)" d="M-4 54Q14 44 28 56L32 112Q18 122 2 112Z" />
                  <path fill="var(--suit-2)" d="M-4 54 6 112H2ZM28 56 24 115l8-3Z" />
                  <path fill="none" stroke="var(--emblem)" strokeWidth="4" d="M9 72 2 80l7 8M18 72l7 8-7 8" />
                  <path fill="none" stroke="var(--emblem)" strokeWidth="5" d="M4 109q13 8 26 0" />
                  {/* Hood with a pointed back, dark face, one wide visor */}
                  <path fill="var(--suit)" d="M-32 36Q-34 8-8 6 16 4 34 22 22 24 20 38 18 60-6 60-28 58-32 36Z" />
                  <path fill="var(--mask)" d="M-28 36Q-28 18-10 17 8 18 8 36 6 54-10 54-26 52-28 36Z" />
                  <path fill="var(--visor)" d="M-27 30Q-10 38 7 28 8 44-8 44-24 45-27 30Z" />
                </g>
              </g>
            </g>
          </g>
        </svg>
        <svg className="sh-corner" viewBox="0 0 190 190"><path className="sh-web" d={HERO_WEB} /></svg>
        <span className="art-sfx">WHOOSH!</span>
      </div>
    </div>
  )
}
