const hours = ['XII', 'I', 'II', '', 'IV', 'V', 'VI', 'VII', 'VIII', '', 'X', 'XI']

// An eclipse inside a broken clock. The side markers give way to the title.
export default function DoomsdayHero() {
  return (
    <svg className="doomsday-hero" viewBox="-260 -260 520 520" aria-hidden="true">
      <defs>
        <radialGradient id="dd-corona">
          <stop offset=".5" stopColor="#c8ffde" />
          <stop offset=".62" stopColor="#47ffb1" />
          <stop offset=".76" stopColor="#13cb83" stopOpacity=".45" />
          <stop offset="1" stopColor="#04ba79" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dd-shadow" cx=".54" cy=".6" r=".6">
          <stop stopColor="#010807" />
          <stop offset=".67" stopColor="#030d0c" />
          <stop offset=".9" stopColor="#0a342a" />
          <stop offset=".98" stopColor="#16aa77" />
          <stop offset="1" stopColor="#eaffed" />
        </radialGradient>
        <radialGradient id="dd-shade">
          <stop offset=".6" stopColor="#020c09" />
          <stop offset=".82" stopColor="#020c09" stopOpacity=".94" />
          <stop offset="1" stopColor="#020c09" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="dd-brass" x2=".75" y2="1">
          <stop stopColor="#634124" />
          <stop offset=".18" stopColor="#fff0bb" />
          <stop offset=".37" stopColor="#ae793d" />
          <stop offset=".52" stopColor="#ffefbb" />
          <stop offset=".62" stopColor="#704624" />
          <stop offset=".82" stopColor="#e1ba74" />
          <stop offset="1" stopColor="#735134" />
        </linearGradient>
        <linearGradient id="dd-silver" x2="0" y2="1">
          <stop stopColor="#effff8" />
          <stop offset=".18" stopColor="#aec8bc" />
          <stop offset=".43" stopColor="#ffffff" />
          <stop offset=".49" stopColor="#cfede0" />
          <stop offset=".52" stopColor="#5d8177" />
          <stop offset=".82" stopColor="#c2edda" />
          <stop offset="1" stopColor="#f6fff9" />
        </linearGradient>
        <radialGradient id="dd-light">
          <stop stopColor="white" />
          <stop offset=".16" stopColor="#d5ffe7" />
          <stop offset=".4" stopColor="#50ffb9" stopOpacity=".65" />
          <stop offset="1" stopColor="#12e299" stopOpacity="0" />
        </radialGradient>
        <filter id="dd-rock" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="4" seed="8" />
          <feColorMatrix values="0 0 0 0 .2  0 0 0 0 .95  0 0 0 0 .65  3 0 0 0 -1.5" />
        </filter>
        <clipPath id="dd-planet"><circle r="151" /></clipPath>
        <pattern id="dd-dust" width="99" height="83" patternUnits="userSpaceOnUse" fill="var(--rune-gold)">
          <circle cx="16" cy="44" r=".8" />
          <circle cx="54" cy="12" r="1.3" />
          <circle cx="40" cy="70" r=".6" />
          <path d="M83 56l5 -3 -4 4Z" />
        </pattern>
        <g id="dd-flare" fill="url(#dd-light)">
          <ellipse rx="122" ry="2.5" />
          <circle r="27" />
          <ellipse rx="2" ry="39" />
        </g>
        <g id="dd-shard">
          <path d="M0 0 8 -12 24 -18 14 -6Z" fill="#11231c" stroke="#88b59a" strokeWidth=".5" />
          <path d="M0 0 8 -12 24 -18 10 -10Z" fill="url(#dd-brass)" />
        </g>
        <text id="dd-title" y="22" textLength="442" lengthAdjust="spacingAndGlyphs" fontSize="65" fontWeight="bold">DOOMSDAY</text>
      </defs>

      <circle r="278" fill="url(#dd-corona)" />
      <circle r="259" fill="url(#dd-dust)" opacity=".75" />
      <g className="dd-orbit" fill="none" stroke="url(#dd-brass)">
        <circle r="226" strokeDasharray="130 14 74 23 3 11" opacity=".65" />
        <circle r="216" strokeWidth="4" strokeDasharray="80 8 49 115 15 6" />
        {hours.map((_, i) => (
          <use key={i} href="#dd-shard" transform={`rotate(${30 * i}) translate(0 ${-222 - i % 3 * 9}) scale(${.5 + i % 4 * .3})`} />
        ))}
      </g>
      <circle r="204" fill="#031811" stroke="url(#dd-brass)" strokeWidth="7" />
      <g fill="none" stroke="url(#dd-brass)">
        <circle r="198" />
        <circle r="193" pathLength="60" strokeDasharray=".06 .94" strokeWidth="6" />
        <circle r="191" pathLength="12" strokeDasharray=".03 .97" strokeWidth="12" />
        <circle r="162" strokeWidth="2" />
      </g>
      <g fill="#f3d89e" fontSize="20" textAnchor="middle">
        {hours.map((hour, i) => hour && (
          <text key={hour} transform={`rotate(${i * 30}) translate(0 -176) rotate(${i > 3 && i < 9 ? 180 : 0})`} y="7">{hour}</text>
        ))}
      </g>

      <circle r="154" fill="url(#dd-shadow)" stroke="#58ffc1" strokeWidth="3" />
      <g clipPath="url(#dd-planet)" opacity=".39">
        <rect x="-152" y="-152" width="304" height="304" filter="url(#dd-rock)" />
      </g>
      <g fill="url(#dd-brass)" stroke="#f7e6b8" strokeWidth=".7">
        <path d="M0 75 -4 -100 0 -154 4 -100Z" />
        <path d="M0 0 -9 -75 -22 -128 -18 -73Z" />
      </g>
      <g className="dd-second">
        <path d="M0 -160V126" stroke="#79ffc0" strokeWidth="1.5" />
        <path d="M-4 -141 0 -160 4 -141 0 -133Z" fill="#eefff5" />
        <circle cy="126" r="5" fill="none" stroke="#79ffc0" strokeWidth="2" />
      </g>
      <g className="dd-glow">
        <use href="#dd-flare" x="-56" y="-144" />
        <use href="#dd-flare" x="52" y="145" />
      </g>

      <ellipse rx="274" ry="68" fill="url(#dd-shade)" />
      <g textAnchor="middle" strokeLinejoin="round">
        <use href="#dd-title" y="5" stroke="#050c08" strokeWidth="7" />
        <use href="#dd-title" y="3" stroke="#345348" strokeWidth="2" />
        <use href="#dd-title" fill="url(#dd-silver)" stroke="#ecfff4" strokeWidth=".6" />
      </g>
      <ellipse cy="40" rx="224" ry="2" fill="url(#dd-light)" />
      <use href="#dd-flare" y="40" />
    </svg>
  )
}
