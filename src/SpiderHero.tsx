// Spider theme: an original comic scene. The developer from the anime theme
// swings over the city on a web line. Colours are CSS variables from
// src/spider.css, so dark (night) and light (day) share the drawing.

// Skyline: x, width and height of each building, far row then near row.
const FAR = [[-6, 52, 190], [50, 40, 240], [94, 56, 170], [154, 38, 220], [196, 60, 150], [262, 44, 205], [310, 54, 255], [368, 42, 185], [414, 72, 225]]
const NEAR = [[-6, 78, 118], [78, 58, 84], [142, 84, 60], [232, 66, 92], [304, 76, 66], [386, 100, 132]]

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
        <svg viewBox="0 0 480 460" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="sh-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--sky-1)" />
              <stop offset="1" stopColor="var(--sky-2)" />
            </linearGradient>
            <pattern id="sh-dots" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <circle cx="5" cy="5" r="2.2" fill="var(--sky-dots)" />
            </pattern>
          </defs>
          <rect width="480" height="460" fill="url(#sh-sky)" />
          <path fill="url(#sh-dots)" d="M0 460V210Q240 300 480 120V460Z" />
          <circle cx="330" cy="130" r="86" fill="var(--orb)" stroke="var(--ink)" strokeWidth="3" />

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

          <path className="sh-web" d={HERO_WEB} />

          {/* The swing turns around the top of the web line. */}
          <g className="sh-swing">
            <path d="M300-60 262 196" fill="none" stroke="var(--web)" strokeWidth="3.5" />
            <g transform="translate(236 262) rotate(14)" stroke="var(--ink)" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round">
              {/* Legs: one tucked, one trailing */}
              <path fill="var(--trousers)" d="M-18 34-34 66q-2 8 6 10l30 8 4-13-22-9 14-24Z" />
              <path fill="var(--shoe)" d="M-2 72 12 75q8 5 4 13l-20-5Z" />
              <path fill="var(--trousers)" d="M2 36 24 68l-8 36 14 4 12-40q1-5-2-9L18 32Z" />
              <path fill="var(--shoe)" d="M16 102l15 4 1 14q-12 2-22-5Z" />
              {/* Free arm */}
              <path fill="var(--sleeve)" d="M-16-18-46 4l-16-12-8 10 20 18q5 3 10 0L-12 2Z" />
              <circle cx="-67" cy="-4" r="7" fill="var(--skin)" />
              {/* Hoodie, bag, gripping arm */}
              <path fill="var(--hoodie)" d="M-20-20q20-12 40 0l2 58q-22 10-44 0Z" />
              <path fill="var(--sleeve)" d="M6-18 10-58l14 1L22-8Z" />
              <circle cx="17" cy="-62" r="8" fill="var(--skin)" />
              <path fill="var(--bag)" d="M-12-8h24q4 0 4 4v28q0 4-4 4h-24q-4 0-4-4V-4q0-4 4-4Z" />
              <path fill="none" stroke="var(--bag-line)" d="M-5 3-11 10l6 7M5 3l6 7-6 7" />
              {/* Head, hair blown back */}
              <path fill="var(--hoodie)" d="M-19-18q15-12 32 0-4 10-16 10t-16-10Z" />
              <path fill="var(--hair)" d="M-20-24-31-28l6-7-13-5 11-6-10-11 14 0-3-13 13 6 3-13 11 8 9-9 4 12 9 0-3 9 6 7-6 6 2 9-9 5-5 8-9-4-8 5Z" />
              <path fill="none" stroke="var(--hair-shine)" d="M-17-54q12-11 25-4" />
            </g>
          </g>
        </svg>
        <span className="art-sfx">WHOOSH!</span>
      </div>
    </div>
  )
}
