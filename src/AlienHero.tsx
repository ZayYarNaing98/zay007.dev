// Alien theme: an original alien wrist device. Its dial cycles through four
// creature silhouettes: the ring clicks round, the window flashes and a wave of
// energy goes out at each change (CSS animation in src/alien.css).

const point = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180
  return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`
}

// Light rays behind the device: thin wedges all the way round.
const RAYS = Array.from({ length: 16 }, (_, i) => `M0 0L${point(i * 22.5, 420)}L${point(i * 22.5 + 8, 420)}Z`).join('')
const TICKS = Array.from({ length: 48 }, (_, i) => `M${point(i * 7.5, 118)}L${point(i * 7.5, i % 4 ? 113 : 107)}`).join('')

// Creatures, about 90 units tall around the origin. evenodd cuts out the eyes.
const CREATURES = [
  // Three-eyed blob on tentacles
  'M0-42C28-42 36-18 34 4 33 16 42 24 40 36 30 38 26 30 22 24 20 34 18 44 8 42 4 36 4 30 0 26-4 30-4 36-8 42-18 44-20 34-22 24-26 30-30 38-40 36-42 24-33 16-34 4-36-18-28-42 0-42ZM-18-14a6 6 0 1 0 12 0 6 6 0 1 0-12 0ZM6-14a6 6 0 1 0 12 0 6 6 0 1 0-12 0ZM-6-28a6 6 0 1 0 12 0 6 6 0 1 0-12 0Z',
  // Antennaed bug with wings
  'M-4-24-14-44-9-46 0-28 9-46 14-44 4-24C14-22 16-12 12-6L42-22C48-8 40 8 16 8L34 26 28 30 12 16C12 30 6 40 0 46-6 40-12 30-12 16L-28 30-34 26-16 8C-40 8-48-8-42-22L-12-6C-16-12-14-22-4-24ZM-8-15a3 4 0 1 0 6 0 3 4 0 1 0-6 0ZM2-15a3 4 0 1 0 6 0 3 4 0 1 0-6 0Z',
  // Horned beast
  'M-12-28C-26-28-32-38-30-46-20-40-12-40-6-34H6C12-40 20-40 30-46 32-38 26-28 12-28L16-18C32-18 40-6 42 16L32 24 26 6 20 12 24 44H8L4 24H-4L-8 44H-24L-20 12-26 6-32 24-42 16C-40-6-32-18-16-18ZM-9-25-2-21-9-19ZM9-25 2-21 9-19Z',
  // One-eyed robot
  'M-3-46H3V-38H22V-12H10V-8H28L38 22H28L22 6V22H14V44H2V26H-2V44H-14V22H-22V6L-28 22H-38L-28-8H-10V-12H-22V-38H-3ZM-9-25a9 7 0 1 0 18 0 9 7 0 1 0-18 0Z',
]

export default function AlienHero() {
  return (
    <div className="alien-hero art-hero" aria-hidden="true">
      <div className="art-panel" data-tilt>
        <svg viewBox="-240 -230 480 460" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="al-back">
              <stop offset="0" stopColor="var(--glow)" stopOpacity="0.75" />
              <stop offset="1" stopColor="var(--glow)" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="al-dial">
              <stop offset="0" stopColor="var(--dial-1)" />
              <stop offset="1" stopColor="var(--dial-2)" />
            </radialGradient>
            <clipPath id="al-window"><path d="M0-84 70 0 0 84-70 0Z" /></clipPath>
          </defs>
          <rect x="-240" y="-230" width="480" height="460" fill="var(--space)" />
          <path className="al-rays" d={RAYS} />
          <circle r="230" fill="url(#al-back)" />

          {/* Strap */}
          <g stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round">
            <path fill="var(--strap)" d="M-74-240H74L88-90H-88ZM-74 240H74L88 90H-88Z" />
            <path fill="var(--strap-light)" d="M-40-240h16l-4 150h-20ZM40-240H24l4 150h20ZM-40 240h16l-4-150h-20ZM40 240H24l4-150h20Z" />
            <path fill="none" d="M-78-196H78M-82-160H82M-78 196H78M-82 160H82" />
          </g>

          {/* Case and side buttons */}
          <g stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round">
            <path fill="var(--case-dark)" d="M-120-40h-26q-8 0-8 8v64q0 8 8 8h26ZM120-40h26q8 0 8 8v64q0 8-8 8h-26Z" />
            <circle r="136" fill="var(--case)" />
            <circle r="122" fill="var(--case-dark)" />
          </g>
          <g className="al-lights">
            <path d="M-147-20h14v40h-14ZM133-20h14v40h-14Z" />
          </g>
          <g className="al-bezel">
            {[45, 135, 225, 315].map(a => <circle key={a} r="6" fill="var(--glow)" stroke="var(--ink)" strokeWidth="2" transform={`rotate(${a}) translate(129 0)`} />)}
            <path className="al-ticks" d={TICKS} />
          </g>

          {/* Dial: a diamond window with one creature at a time */}
          <circle r="98" fill="var(--case-dark)" stroke="var(--glow)" strokeWidth="5" />
          <path d="M0-84 70 0 0 84-70 0Z" fill="url(#al-dial)" stroke="var(--glow)" strokeWidth="4" strokeLinejoin="round" />
          <g clipPath="url(#al-window)">
            <g className="al-creatures" fill="var(--creature)" fillRule="evenodd">
              {CREATURES.map((d, i) => (
                <path key={i} d={d} style={{ animationDelay: `${i * 2.5}s` }} />
              ))}
            </g>
            <rect className="al-flash" x="-80" y="-90" width="160" height="180" />
          </g>
          <circle className="al-wave" r="100" />
          <path className="al-shine" d="M-84-62A104 104 0 0 1-20-102" />
        </svg>
        <span className="art-sfx">DEPLOY TIME!</span>
      </div>
    </div>
  )
}
