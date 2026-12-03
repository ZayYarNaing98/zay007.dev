// Anime theme hero: an original scene drawn as one manga panel. A developer
// and a cat look out over a town, Mount Fuji and a huge moon (the sun in the
// light theme). All colours are CSS variables set in src/anime.css, so dark
// and light share the drawing. ヒュウウ is the sound of wind in manga.

const STARS = [[40, 46], [92, 92], [150, 34], [66, 150], [128, 128], [204, 66], [30, 204], [392, 38], [440, 92], [420, 160], [452, 218], [178, 168], [350, 26], [108, 196]]
// Town skyline: x, width and height of each building.
const TOWN = [[0, 34, 40], [30, 26, 62], [58, 40, 34], [96, 24, 54], [122, 36, 30], [162, 30, 44], [196, 44, 26], [244, 28, 50], [274, 38, 32], [314, 26, 60], [342, 40, 36], [384, 30, 52], [416, 34, 30], [446, 34, 48]]
const GROUND = 352
// Petals blown across the panel: start height, size, seconds, head start.
const GUST = [[60, 1, 7, 1], [130, 0.7, 9, 6], [190, 1.2, 6, 3], [250, 0.8, 8, 7.5], [300, 1.1, 6.5, 5], [340, 0.7, 10, 2], [20, 0.8, 8.5, 4]]

export default function AnimeHero() {
  return (
    <div className="anime-hero art-hero" aria-hidden="true">
      <div className="art-panel" data-tilt>
        <svg viewBox="0 0 480 460" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="ah-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--sky-1)" />
              <stop offset="0.45" stopColor="var(--sky-2)" />
              <stop offset="0.78" stopColor="var(--sky-3)" />
            </linearGradient>
            <radialGradient id="ah-halo">
              <stop offset="0.45" stopColor="var(--orb)" stopOpacity="0.55" />
              <stop offset="1" stopColor="var(--orb)" stopOpacity="0" />
            </radialGradient>
            <pattern id="ah-dots" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <circle cx="4.5" cy="4.5" r="2" fill="var(--orb-shade)" />
            </pattern>
            <clipPath id="ah-orb"><circle cx="292" cy="158" r="92" /></clipPath>
          </defs>

          <rect width="480" height="460" fill="url(#ah-sky)" />
          <g className="ah-stars">
            {STARS.map(([x, y], i) => (
              <path key={i} style={{ animationDelay: `${(i % 5) * -0.9}s` }} d={`M${x} ${y - 5}Q${x} ${y} ${x + 5} ${y}Q${x} ${y} ${x} ${y + 5}Q${x} ${y} ${x - 5} ${y}Q${x} ${y} ${x} ${y - 5}Z`} />
            ))}
          </g>
          <path className="ah-comet" d="M20 120 170 52 24 126Z" />

          {/* Moon or sun, with halftone shading on its lower side */}
          <circle cx="292" cy="158" r="164" fill="url(#ah-halo)" />
          <circle cx="292" cy="158" r="92" fill="var(--orb)" />
          <path clipPath="url(#ah-orb)" fill="url(#ah-dots)" d="M180 200Q300 240 400 90V270H180Z" />

          {/* Clouds: a lit top and a shaded base, as in cel animation */}
          <g className="ah-cloud ah-cloud-far">
            <path fill="var(--cloud)" d="M-30 262c4-20 26-26 40-16 6-28 46-34 60-10 16-14 44-6 46 14 20-6 36 4 38 18 0 10-184 8-184-6Z" />
            <path fill="var(--cloud-shade)" d="M-30 262c30-10 50 4 74-4s54 8 78 0 30 4 32 10c0 10-184 8-184-6Z" />
          </g>
          <g className="ah-cloud">
            <path fill="var(--cloud)" d="M318 250c2-18 24-24 36-14 8-30 52-32 62-6 18-16 46-4 46 16 24-4 44 8 44 22 0 12-190 8-188-18Z" />
            <path fill="var(--cloud-shade)" d="M318 250c28-6 46 8 70 0s56 10 80 2 36 6 38 16c0 12-190 8-188-18Z" />
          </g>

          {/* Mount Fuji */}
          <g transform="translate(-42 0)">
            <path fill="var(--fuji)" d="M20 352C88 316 128 254 158 218q22-8 46 0c32 40 78 100 150 134Z" />
            <path fill="var(--fuji-shade)" d="M186 215q10 0 18 3c32 40 78 100 150 134H232c-8-50-30-90-46-137Z" />
            <path fill="var(--snow)" d="M158 218q22-8 46 0l26 33-14-5-9 16-13-14-13 20-12-19-14 13-7-14-17 7Z" />
          </g>

          {/* Town */}
          <g fill="var(--town)">
            <rect y={GROUND - 22} width="480" height="80" />
            {TOWN.map(([x, w, h]) => <rect key={x} x={x} y={GROUND - h} width={w} height={h + 40} />)}
          </g>
          <g className="ah-windows">
            {TOWN.flatMap(([x, w, h], i) =>
              [0, 1, 2].filter(n => 10 + n * 14 < h && (i + n) % 3 !== 0).map(n => (
                <rect key={`${x}-${n}`} x={x + 6 + ((i * 5 + n * 7) % Math.max(1, w - 18))} y={GROUND - h + 8 + n * 14} width="6" height="5" />
              )),
            )}
          </g>

          {/* Utility pole and wires */}
          <g fill="none" stroke="var(--ink)" strokeWidth="1.6">
            <path d="M-4 196Q40 224 72 208T480 176M-4 212Q40 240 72 222T480 198" />
            <path strokeWidth="6" d="M72 188V420" />
            <path strokeWidth="4" d="M46 208H98M50 222H94" />
          </g>

          {/* Torii gate */}
          <g className="ah-torii" transform="translate(-18 0)" stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round">
            <path d="M356 274h11l-4 134h-13ZM431 274h11l6 134h-13Z" />
            <path d="M344 294h110v11H344Z" />
            <path d="M393 270h12v25h-12Z" />
            <path d="M328 248q71 18 142 0l-5 21q-66 10-132 0Z" />
            <path fill="var(--ink)" d="M324 240q75 20 150 0l-3 12q-72 18-144 0Z" />
          </g>

          {/* Hill */}
          <path fill="var(--hill)" stroke="var(--ink)" strokeWidth="3" d="M-6 420Q110 366 250 384T486 400V466H-6Z" />
          <path fill="var(--hill-shade)" d="M-6 440Q130 396 270 412T486 428V466H-6Z" />
          <path className="ah-grass" d="M20 412l5-15 4 13 7-17 2 14M150 386l4-14 5 13 6-16 3 15M300 390l4-13 5 12 7-15 2 15M452 400l4-14 5 13 6-12 2 13" />

          {/* Developer, seen from behind, hair and scarf in the wind */}
          <g stroke="var(--ink)" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
            <path fill="var(--trousers)" d="M206 334l-3 60h17l5-42 6 42h17l-4-60Z" />
            <path fill="var(--shoe)" d="M201 392h20v8h-23q-1-6 3-8ZM230 392h19q5 3 4 8h-23Z" />
            <path className="ah-scarf" fill="var(--scarf)" d="M214 270C190 262 176 280 152 268c-12-6-24-2-34 6 14 0 18 10 32 12 24 4 40-10 64 0Z" />
            <path fill="var(--jacket)" d="M208 270q17-8 34 0 14 4 16 20l4 44q-6 5-11 2l-5-30 1 36q-22 8-44 0l1-36-5 30q-6 3-11-2l4-44q2-16 16-20Z" />
            <path fill="none" stroke="var(--jacket-line)" d="M211 278q14 16 28 0" />
            <path fill="var(--bag)" d="M211 292h28q4 0 4 5v25q0 5-4 5h-28q-4 0-4-5v-25q0-5 4-5Z" />
            <path fill="none" stroke="var(--bag-line)" d="M221 303l-5 6 5 6M230 303l5 6-5 6" />
            <path fill="var(--skin)" d="M218 258h14v14h-14ZM203 246q-5 0-4 6t6 5ZM247 246q5 0 4 6t-6 5Z" />
            <path fill="var(--scarf)" d="M207 266q18-7 36 0 4 8-2 11-16 5-32 0-6-3-2-11Z" />
            <g className="ah-hair">
            <path fill="var(--hair)" d="M204 258l-9-6 4-7-12-6 10-5-9-11 13 0-2-13 12 6 4-12 10 8 9-10 5 11 13-5-1 12 12 2-7 9 8 9-9 4 3 11-9 1-4 7-8-4-8 6-7-5-8 5-5-6Z" />
            <path fill="none" stroke="var(--hair-shine)" strokeWidth="3" d="M207 229q16-10 33-1" />
            </g>
          </g>

          {/* Cat */}
          <g stroke="var(--ink)" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
            <path className="ah-tail" fill="none" strokeWidth="9" d="M296 391q20 3 18-16" />
            <path className="ah-tail" fill="none" stroke="var(--cat)" strokeWidth="5" d="M296 391q20 3 18-16" />
            <path fill="var(--cat)" d="M276 394q-4-26 8-33h6q13 7 9 33Z" />
            <path fill="var(--cat)" d="M274 362l-2-17 9 5h12l9-5-2 17q-3 8-13 8t-13-8Z" />
            <path fill="var(--scarf)" d="M278 367q9 5 18 0v5q-9 5-18 0Z" />
          </g>

          <g fill="var(--petal)">
            {GUST.map(([y, size, seconds, start]) => (
              <g key={y} className="ah-gust" style={{ animationDuration: `${seconds}s`, animationDelay: `-${start}s` }}>
                <path transform={`translate(${470 - y} ${y}) scale(${size})`} d="M-9 0C-4-8 6-7 9-2L6 0 9 2C6 7-4 8-9 0Z" />
              </g>
            ))}
          </g>
        </svg>
        <span className="art-sfx" lang="ja">ヒュウウ</span>
      </div>
    </div>
  )
}
