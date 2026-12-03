// Robo Cat theme: an original robot cat from the future. It hovers on a
// propeller, gadgets pop out of its belly hatch, and a door in the sky swings
// open onto space. Colours and motion are in src/robocat.css.

// Gadgets fly from the hatch to these offsets.
const GADGETS = [
  { to: [-130, -90], art: 'M-13-10H13V10H-13ZM-8-4-3 0-8 4M0 5H7' }, // terminal
  { to: [-98, 22], art: 'M-8 12V-12M-8-2Q8-2 8-10M-8-16a4 4 0 1 0 .1 0M8-18a4 4 0 1 0 .1 0M-8 12a4 4 0 1 0 .1 0' }, // git branch
  { to: [78, 96], art: 'M-5 12H5M-6 6Q-12 0-9-7 0-18 9-7 12 0 6 6Z' }, // bulb
  { to: [-66, -232], art: 'M-13 5Q-15-5-5-5 0-15 8-7 17-6 13 5Z' }, // cloud
]

export default function RoboCatHero() {
  return (
    <div className="robocat-hero art-hero" aria-hidden="true">
      <div className="art-panel" data-tilt>
        <svg viewBox="0 0 480 460" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="rc-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--sky-1)" />
              <stop offset="1" stopColor="var(--sky-2)" />
            </linearGradient>
            <clipPath id="rc-doorway"><path d="M322 130h78v138h-78Z" /></clipPath>
          </defs>
          <rect width="480" height="460" fill="url(#rc-sky)" />
          <g className="rc-cloud" fill="var(--cloud)">
            <path d="M40 120q4-22 26-18 10-24 36-14 18-8 26 12 22-2 22 20Z" />
            <path d="M330 84q4-16 20-13 8-18 28-10 14-6 20 9 16-2 17 14Z" />
            <path d="M10 320q4-22 26-18 10-24 36-14 18-8 26 12 22-2 22 20Z" opacity="0.7" />
          </g>

          {/* Town on a hill */}
          <g stroke="var(--ink)" strokeWidth="3" strokeLinejoin="round">
            <path fill="var(--hill)" d="M-6 408Q120 356 250 386T486 380V466H-6Z" />
            <path fill="#fff6e0" d="M96 376h40v30H96ZM330 372h44v32h-44Z" />
            <path fill="#ff8a5c" d="M88 378l28-24 28 24ZM322 374l30-26 30 26Z" />
            <path fill="var(--sky-1)" d="M110 386h12v12h-12ZM345 383h14v12h-14Z" />
          </g>

          {/* Door in the sky, opening onto space */}
          <g stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round">
            <path fill="var(--door-frame)" d="M310 118h102v162H310Z" />
            <path fill="#1d1650" d="M322 130h78v138h-78Z" />
            <g clipPath="url(#rc-doorway)" stroke="none">
              <circle cx="372" cy="216" r="20" fill="#ffb347" />
              <path d="M340 226q34 8 64-22" fill="none" stroke="#ffe3a8" strokeWidth="4" />
              <path fill="#ffffff" d="M338 150h4v4h-4ZM384 158h3v3h-3ZM352 182h3v3h-3ZM334 246h4v4h-4ZM388 250h3v3h-3ZM364 142h3v3h-3Z" />
            </g>
            <g className="rc-door">
              <path fill="var(--door)" d="M322 130h78v138h-78Z" />
              <path fill="none" strokeWidth="3" d="M333 142h56v46h-56ZM333 200h56v56h-56Z" />
              <circle cx="390" cy="196" r="5" fill="#ffd447" strokeWidth="3" />
            </g>
          </g>

          {/* Robot cat */}
          <g className="rc-float" stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
            <path fill="none" strokeWidth="10" d="M232 300q40 8 46-24" />
            <path fill="none" stroke="var(--cat)" strokeWidth="4" d="M232 300q40 8 46-24" />
            <path fill="var(--bolt)" strokeWidth="3" d="M280 240l-14 20h10l-6 18 20-24h-10l8-14Z" />
            <path fill="var(--cat)" d="M144 262 108 238q-8-4-12 4t4 12l38 34ZM216 262l36-32q8-6 13 1t-2 13l-35 42Z" />
            <circle cx="102" cy="242" r="14" fill="var(--cream)" />
            <circle cx="260" cy="232" r="14" fill="var(--cream)" />
            <path fill="var(--cat)" d="M136 262q44-18 88 0 14 60-10 84h-68q-24-24-10-84Z" />
            <ellipse cx="154" cy="350" rx="24" ry="13" fill="var(--cream)" />
            <ellipse cx="206" cy="350" rx="24" ry="13" fill="var(--cream)" />
            <circle cx="180" cy="300" r="34" fill="var(--cream)" />
            <path className="rc-hatch" fill="var(--hatch)" d="M156 300h48q0 24-24 24t-24-24Z" />

            {/* Head: ears, cheeks and a screen for a face */}
            <path fill="var(--cat)" d="M108 168 104 108q0-8 8-4l44 28ZM252 168l4-60q0-8-8-4l-44 28Z" />
            <path fill="var(--ear)" strokeWidth="3" d="M116 150l-2-30 24 16ZM244 150l2-30-24 16Z" />
            <path fill="var(--cat)" d="M180 120q84 0 84 72t-84 70q-84 0-84-70t84-72Z" />
            <path fill="var(--screen)" d="M128 156h104q18 0 18 18v36q0 30-30 30h-80q-30 0-30-30v-36q0-18 18-18Z" />
            <g fill="none" stroke="var(--led)" strokeWidth="7">
              <path className="rc-eyes" d="M138 196q12-20 24 0M198 196q12-20 24 0" />
              <path strokeWidth="5" d="M168 214q6 8 12 0 6 8 12 0" />
            </g>
            <path fill="none" strokeWidth="3" d="M92 196H70M94 212l-22 6M268 196h22M266 212l22 6" />
            <path fill="var(--collar)" d="M132 254q48 18 96 0l2 12q-50 20-100 0Z" />
            <circle cx="180" cy="272" r="10" fill="#ffd447" />
            <path strokeWidth="3" fill="none" d="M176 268l-4 4 4 4M184 268l4 4-4 4" />

            <path fill="none" strokeWidth="6" d="M180 120V96" />
            <path className="rc-propeller" fill="var(--bolt)" d="M180 96q-50-16-56 0 6 14 56 0 50-16 56 0-6 14-56 0Z" />
            <circle cx="180" cy="96" r="6" fill="var(--collar)" />
          </g>

          <g transform="translate(180 306)">
            {GADGETS.map(({ to: [x, y], art }, i) => (
              <g key={art} className="rc-gadget" style={{ '--x': `${x}px`, '--y': `${y}px`, animationDelay: `${i * 1.5}s` } as React.CSSProperties}>
                <circle r="26" fill="var(--bubble)" stroke="var(--ink)" strokeWidth="3" />
                <path d={art} fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ))}
          </g>
        </svg>
        <span className="art-sfx">POP!</span>
      </div>
    </div>
  )
}
