// Banana theme: an original factory where a crew of bananas in hard hats
// builds, tests and deploys crates on a conveyor belt. Colours and motion are
// in src/banana.css. Phones crop the wide scene to the crew in the middle.

const BELT = 330
// Crates are 150 apart and the belt moves 150 per loop, so the loop is seamless.
const CRATES = Array.from({ length: 9 }, (_, i) => i * 150 - 180)
const ROLLERS = Array.from({ length: 17 }, (_, i) => i * 60)

function Banana({ x, delay, tool }: { x: number; delay: number; tool: string }) {
  return (
    <g transform={`translate(${x} 232)`}>
      <g className="bn-jump" style={{ animationDelay: `${delay}s` }}>
        <path className="bn-limb" d="M-12 8-38-12M36 4 58-18" />
        <path className="bn-tool" transform="translate(60 -22)" d={tool} />
        <path className="bn-limb" d="M0 56-6 92M18 56 22 92" />
        <path fill="var(--shoe)" d="M-20 98q0-12 14-12h6v12ZM14 98V86h8q14 0 14 12Z" />
        <path fill="var(--banana)" d="M-8-74 8-76 12-58Q42-34 42 6 42 48 10 70-2 76-10 66-4 50-12 26-22-6-18-30-16-48-8-58Z" />
        <path className="bn-shade" d="M24-40Q34-18 32 8 28 40 6 60" />
        <path fill="var(--tip)" d="M10 70Q-2 76-10 66L-7 56Q2 62 14 58Z" />
        <g strokeWidth="3">
          <circle cx="-4" cy="-12" r="11" fill="#ffffff" />
          <circle cx="19" cy="-12" r="11" fill="#ffffff" />
        </g>
        <g className="bn-look" stroke="none" fill="var(--ink)">
          <circle cx="-2" cy="-11" r="5" />
          <circle cx="21" cy="-11" r="5" />
        </g>
        <path fill="var(--mouth)" strokeWidth="3" d="M-5 10q13 5 27-2-2 18-14 18T-5 10Z" />
        <path fill="var(--hat)" d="M-24-38Q-24-72 8-72T40-38Z" />
        <path fill="var(--hat)" d="M-32-42H48q4 10-4 10H-28q-8 0-4-10Z" />
        <path fill="none" strokeWidth="3" d="M0-70v26M16-70v26" />
      </g>
    </g>
  )
}

export default function BananaHero() {
  return (
    <div className="banana-hero art-hero" aria-hidden="true">
      <div className="art-panel">
        <svg viewBox="0 0 960 420" preserveAspectRatio="xMidYMid slice">
          <rect width="960" height="420" fill="var(--wall)" />
          <path className="bn-tiles" d="M0 70H960M0 140H960M0 210H960M0 280H960M80 0V70M240 0V70M400 0V70M560 0V70M720 0V70M880 0V70M160 70v70M320 70v70M480 70v70M640 70v70M800 70v70M80 140v70M240 140v70M400 140v70M560 140v70M720 140v70M880 140v70M160 210v70M320 210v70M480 210v70M640 210v70M800 210v70" />

          <g stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
            {/* Pipes and a lamp */}
            <path fill="none" strokeWidth="22" d="M-10 44H250V-10M970 60H720V-10" />
            <path fill="none" stroke="var(--pipe)" strokeWidth="14" d="M-10 44H250V-10M970 60H720V-10" />
            <path fill="var(--hat)" d="M480 0v30M440 56q0-28 40-28t40 28Z" />

            {/* Build machine, with a turning gauge and smoke */}
            <g className="bn-smoke" fill="var(--smoke)" strokeWidth="3">
              <circle cx="86" cy="112" r="15" />
              <circle cx="86" cy="112" r="11" />
            </g>
            <path fill="var(--machine)" d="M70 164v-38h32v38M30 164H226v166H30Z" />
            <path fill="var(--ink)" d="M176 246h50v84h-50Z" />
            <circle cx="90" cy="236" r="30" fill="#ffffff" />
            <path className="bn-needle" stroke="var(--mouth)" strokeWidth="5" d="M90 236V214" />
            <path fill="none" strokeWidth="3" d="M66 236h6M114 236h-6" />
            <path fill="var(--hat)" strokeWidth="3" d="M50 284h26v20H50ZM86 284h26v20H86Z" />

            {/* Deploy chute */}
            <path fill="var(--machine)" d="M756 330V190q0-30 30-30h190v170Z" />
            <path fill="var(--ink)" d="M756 330v-84h52v84Z" />
            <path fill="#ffffff" d="M850 290v-40q0-30 26-50 26 20 26 50v40Z" />
            <path fill="var(--mouth)" d="M850 268l-16 24h16ZM902 268l16 24h-16Z" />
            <circle cx="876" cy="244" r="10" fill="var(--pipe)" />
          </g>
          <g className="bn-label">
            <text x="128" y="194">BUILD</text>
            <text x="868" y="188">DEPLOY</text>
          </g>

          <g stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
            <Banana x={330} delay={0} tool="M-3 8-3-8Q-12-14-8-24L-2-18 4-18 8-24Q14-14 5-8L5 8Z" />
            <Banana x={478} delay={-0.45} tool="M-12-24H14V10H-12ZM-6-12l4 5 9-10M-6 2H8" />
            <Banana x={626} delay={-0.9} tool="M0 14V-30L28-20 0-10" />
          </g>

          {/* Conveyor belt */}
          <g stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round">
            <g className="bn-belt">
              {CRATES.map((x, i) => (
                <g key={x} transform={`translate(${x} ${BELT - 46})`}>
                  <path fill="var(--crate)" d="M0 0H62V46H0Z" />
                  <path fill="none" strokeWidth="3" d="M0 12H62M0 34H62" />
                  <path fill="none" stroke="var(--crate-mark)" strokeWidth="4" strokeLinecap="round" d={i % 2 ? 'M22 18l-7 5 7 5M40 18l7 5-7 5' : 'M20 23l8 7 15-14'} />
                </g>
              ))}
            </g>
            <path fill="var(--belt)" d={`M-10 ${BELT}H970v40H-10Z`} />
            {ROLLERS.map((x) => (
              <g key={x} transform={`translate(${x} ${BELT + 20})`}>
                <g className="bn-roller">
                  <circle r="13" fill="var(--pipe)" strokeWidth="3" />
                  <path strokeWidth="3" d="M-8 0H8" />
                </g>
              </g>
            ))}
            <path fill="var(--floor)" d="M-10 370H970v60H-10Z" />
          </g>
        </svg>
        <span className="art-sfx">BANANA!</span>
      </div>
    </div>
  )
}
