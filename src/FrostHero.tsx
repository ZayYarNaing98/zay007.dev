// Frost theme: an original fox made of ice crystals, sitting on a frozen lake
// under the aurora. Flat facets, no outlines. Colours and motion are in
// src/frost.css. Phones show only the middle 400 units.

// Snow: x, radius, seconds per fall, head start in seconds.
const SNOW = [[60, 3, 9, 2], [150, 2, 12, 7], [236, 3, 10, 5], [300, 2, 13, 1], [352, 3, 9, 6], [408, 2, 11, 9], [462, 3, 12, 3], [530, 2, 9, 8], [584, 3, 11, 0], [640, 2, 13, 5], [700, 3, 10, 9], [782, 2, 12, 4], [860, 3, 9, 7], [920, 2, 11, 2]]
// Ice spikes: x, height, half width.
const SPIKES = [[92, 96, 20], [130, 60, 15], [214, 44, 13], [748, 52, 14], [826, 104, 21], [866, 66, 16]]

function Block({ x, y, delay, mark }: { x: number; y: number; delay: number; mark: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="fr-block" style={{ animationDelay: `${delay}s` }}>
        <path fill="var(--ice-2)" d="M0-38 32-20V18L0 36-32 18V-20Z" />
        <path fill="var(--ice-1)" d="M0-38 32-20 0-4-32-20Z" />
        <path fill="var(--ice-3)" d="M0-4 32-20V18L0 36Z" />
        <path className="fr-mark" d={mark} />
      </g>
    </g>
  )
}

export default function FrostHero() {
  return (
    <div className="frost-hero art-hero" aria-hidden="true">
      <div className="art-panel">
        <svg viewBox="0 0 960 340" preserveAspectRatio="xMidYMax slice">
          <defs>
            {[1, 2].map((n) => (
              <linearGradient key={n} id={`fr-light-${n}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={`var(--aurora-${n})`} stopOpacity="0" />
                <stop offset="0.75" stopColor={`var(--aurora-${n})`} stopOpacity="0.7" />
                <stop offset="1" stopColor={`var(--aurora-${n})`} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>
          <g>
            <path className="fr-aurora" fill="url(#fr-light-1)" d="M-60 60Q120-10 300 50T660 40 1020 60V190Q840 120 660 176T300 170-60 190Z" />
            <path className="fr-aurora fr-aurora-2" fill="url(#fr-light-2)" d="M-60 20Q160 90 380 20T760 30 1020 10V130Q880 176 740 130T360 140-60 120Z" />
          </g>
          <path className="fr-comet" d="M0 0 120-34 8 12Z" />

          {/* Mountains and lake */}
          <path fill="var(--peak-far)" d="M0 250 110 150 190 210 300 120 420 232 540 150 640 220 760 110 870 206 960 150V340H0Z" />
          <path fill="var(--peak-snow)" d="M300 120 268 146 296 156 318 144 336 154ZM760 110 726 141 756 152 780 140 800 145ZM110 150 88 170 112 178 136 170Z" />
          <path fill="var(--peak-near)" d="M0 288 90 226 200 276 330 240 470 284 620 244 760 280 880 230 960 270V340H0Z" />
          <path fill="var(--lake)" d="M0 282H960V340H0Z" />
          <path className="fr-cracks" d="M40 304 180 292 250 312M330 326 420 306 560 322 650 300M700 318 800 296 930 310" />
          {SPIKES.map(([x, h, w]) => (
            <g key={x} transform={`translate(${x} 300)`}>
              <path fill="var(--ice-2)" d={`M${-w} 0 ${-w / 2} ${-h * 0.7} 0 ${-h} ${w} 0Z`} />
              <path fill="var(--ice-3)" d={`M0 ${-h} ${w} 0H${w * 0.2}Z`} />
            </g>
          ))}

          <Block x={334} y={236} delay={0} mark="M-19-2l-6 9 6 8M-12 2l6 13-6 5" />
          <Block x={636} y={150} delay={-1.7} mark="M-24-1l9 10-9 3M-12 18l8 5" />

          {/* The fox */}
          <ellipse cx="490" cy="308" rx="104" ry="9" fill="var(--ice-4)" opacity="0.45" />
          <g transform="translate(476 308) scale(1.08)">
            <g className="fr-tail">
              <path fill="var(--ice-3)" d="M30-2 88-2 124-38 106-66 76-56 44-40Z" />
              <path fill="var(--ice-2)" d="M44-40 76-56 106-66 92-30Z" />
              <path fill="var(--ice-0)" d="M106-66 124-38 136-104 112-88Z" />
              <path fill="var(--ice-1)" d="M106-66 112-88 136-104 118-70Z" />
            </g>
            <path fill="var(--ice-4)" d="M6 0 22-62 50-40 60 0Z" />
            <path fill="var(--ice-3)" d="M22-62 50-40 34-18Z" />
            <path fill="var(--ice-2)" d="M-32 0-30-58-16-108H16L32-56 24 0Z" />
            <path fill="var(--ice-3)" d="M16-108 32-56 24 0 8-44Z" />
            <path fill="var(--ice-0)" d="M-18-108H18L10-58 0-36-10-58Z" />
            <path fill="var(--ice-1)" d="M0-36-10-58-18-108 0-84Z" />
            <path fill="var(--ice-1)" d="M-24 0-18-48-4-34-4 0Z" />
            <path fill="var(--ice-2)" d="M4 0 4-34 18-48 20 0Z" />
            <g className="fr-head">
              <path fill="var(--ice-2)" d="M-46-148-42-208-16-172H16L42-208 46-148 24-118 0-96-24-118Z" />
              <path fill="var(--ice-4)" d="M-38-192-35-160-22-170ZM38-192 35-160 22-170Z" />
              <path fill="var(--ice-1)" d="M-16-172H16L0-128Z" />
              <path fill="var(--ice-3)" d="M16-172 46-148 12-132 0-128Z" />
              <path fill="var(--ice-0)" d="M-46-148-12-132 0-96-24-118Z" />
              <path fill="var(--ice-1)" d="M46-148 12-132 0-96 24-118Z" />
              <path fill="var(--ice-0)" d="M0-128 12-132 0-96-12-132Z" />
              <path fill="var(--deep)" d="M-7-108H7L0-97Z" />
              <path className="fr-eyes" d="M-30-146-11-136-22-132ZM30-146 11-136 22-132Z" />
            </g>
          </g>

          <g className="fr-snow">
            {SNOW.map(([x, r, seconds, start]) => (
              <circle key={x} cx={x} cy={(start / seconds) * 300} r={r} style={{ animationDuration: `${seconds}s`, animationDelay: `-${start}s` }} />
            ))}
          </g>
        </svg>
      </div>
    </div>
  )
}
