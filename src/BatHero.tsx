// Bat theme: an original gothic city in the rain. A hooded, caped figure
// watches from a ledge, a searchlight throws a code symbol onto the
// clouds, bats circle and distant lightning flickers. Colours and motion are in src/bat.css.

// Skyline: x, width, height and whether the building has a spire.
const FAR = [[-10, 70, 210, 0], [56, 54, 270, 1], [106, 80, 190, 0], [182, 50, 250, 1], [228, 84, 200, 0], [308, 56, 290, 1], [360, 76, 215, 0], [432, 48, 255, 1], [476, 90, 185, 0], [562, 54, 240, 1], [612, 78, 205, 0], [686, 56, 285, 1], [738, 84, 210, 0], [818, 52, 260, 1], [866, 104, 195, 0]]
const NEAR = [[-10, 120, 120, 0], [106, 70, 165, 1], [172, 130, 90, 0], [298, 76, 140, 1], [370, 110, 84, 0], [690, 100, 110, 0], [786, 72, 170, 1], [854, 116, 125, 0]]
const RAIN = Array.from({ length: 60 }, (_, i) => `M${(i * 167) % 1010} ${(i * 97) % 540}l-7 26`).join('')
const BATS = [[300, 150, 0.5], [390, 96, 0.36], [690, 190, 0.6], [760, 120, 0.4]]

const skyline = (rows: number[][]) =>
  rows.map(([x, w, h, spire]) => `M${x} 540V${540 - h}${spire ? `L${x + w / 2} ${540 - h - w * 1.1}` : ''}L${x + w} ${540 - h}V540Z`).join('')

/** A bat from the front, wings out, about 120 wide around the origin. */
function Bat() {
  return (
    <>
      <path className="bt-wing bt-wing-left" d="M-4-6C-18-12-26-26-34-30-44-26-56-14-62 6-52 0-44 2-40 10-34 2-26 4-22 14-18 6-10 6-4 12Z" />
      <path className="bt-wing" d="M4-6C18-12 26-26 34-30 44-26 56-14 62 6 52 0 44 2 40 10 34 2 26 4 22 14 18 6 10 6 4 12Z" />
      <path d="M-7-18-5-9Q0-12 5-9L7-18 10-4Q8 14 0 24-8 14-10-4Z" />
    </>
  )
}

export default function BatHero() {
  return (
    <div className="bat-hero art-hero" aria-hidden="true">
      <div className="art-panel">
        <svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="bt-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--sky-1)" />
              <stop offset="1" stopColor="var(--sky-2)" />
            </linearGradient>
            <linearGradient id="bt-beam" gradientUnits="userSpaceOnUse" x1="800" y1="520" x2="540" y2="140">
              <stop offset="0" stopColor="var(--signal)" stopOpacity="0.5" />
              <stop offset="1" stopColor="var(--signal)" stopOpacity="0.12" />
            </linearGradient>
          </defs>
          <rect width="960" height="540" fill="url(#bt-sky)" />
          <g className="bt-clouds" fill="var(--cloud)">
            <path d="M-40 90q60-50 130-24 70-46 150-6 90-40 160 10 100-40 170 4 90-44 170 0 90-34 160 14 70-20 120 12V0H-40Z" opacity="0.6" />
            <path d="M-40 44q80-34 160-8 90-38 170 4 90-38 190 0 90-36 170 4 100-34 170 4 80-20 160 6V0H-40Z" />
          </g>
          <path className="bt-bolt" d="M196 40l-34 96h26l-30 88 70-108h-28l36-76Z" />

          <g className="bt-signal">
            <path fill="url(#bt-beam)" d="M796 520 472 146a76 76 0 0 1 144-46L812 514Z" />
            <circle cx="544" cy="124" r="76" fill="var(--signal)" />
            <path d="M520 98 492 124l28 26M568 98l28 26-28 26M554 88l-20 72" fill="none" stroke="var(--figure)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          <path fill="var(--far)" d={skyline(FAR)} />
          <g className="bt-windows">
            {FAR.flatMap(([x, w, h], i) =>
              [0, 1, 2, 3, 4].map((n) =>
                (i + n) % 3 ? null : <path key={`${x}-${n}`} d={`M${x + 12 + ((n * 13 + i * 5) % (w - 24))} ${540 - h + 22 + n * 26}v-7q3-6 6 0v7Z`} />,
              ),
            )}
          </g>
          <path fill="var(--near)" d={skyline(NEAR)} />
          <g className="bt-windows">
            {NEAR.flatMap(([x, w, h], i) =>
              [0, 1, 2].map((n) =>
                (i + n) % 2 ? null : <path key={`${x}-${n}`} d={`M${x + 16 + ((n * 29 + i * 11) % (w - 34))} ${540 - h + 40 + n * 24}v-11q5-9 10 0v11Z`} />,
              ),
            )}
          </g>

          <g fill="var(--figure)">
            {BATS.map(([x, y, size], i) => (
              <g key={x} className="bt-flock" style={{ animationDelay: `${i * -1.7}s` }}>
                <g transform={`translate(${x} ${y}) scale(${size})`}><Bat /></g>
              </g>
            ))}
          </g>

          {/* Ledge with a stone gargoyle, and the watcher */}
          <g fill="var(--figure)">
            <path d="M470 540V418H440v-18h238v18h-24v122Z" />
            <path d="M440 402q-34 2-52-16l-18 2 12-12-6-14 14 4 8-14 8 16q16 2 34 0l22-22q10 24 4 56Z" />
            <path d="M562 404l3-64h44l5 64h-18l-8-44-8 44Z" />
            <path className="bt-cape" d="M566 262q22-12 42 0 22 36 24 142-12-14-22-2-10-12-22 2-12-14-26 0-14-14-34 4-14-12-36 2-8-14-30-8 62-40 104-140Z" />
            <path d="M564 268q-2-44 24-54 28 12 24 54-24 14-48 0Z" />
            <path d="M556 276l14-22 18 12 18-12 14 22q-32 14-64 0Z" />
          </g>
          <g className="bt-rim">
            <path d="M566 252q0-28 21-37M540 320q16-26 24-50M441 400h60M392 350l5 10" />
          </g>

          <g className="bt-rain"><path d={RAIN} /><path d={RAIN} transform="translate(0 -540)" /></g>
          <rect className="bt-flash" width="960" height="540" />
        </svg>
      </div>
    </div>
  )
}
