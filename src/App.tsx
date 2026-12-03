import { useEffect, useRef, useState } from 'react'
import './App.css'
import './themes.css'
import './anime.css'
import './spider.css'
import './alien.css'
import './robocat.css'
import './bat.css'
import './banana.css'
import AlienHero from './AlienHero'
import AnimeHero from './AnimeHero'
import BananaHero from './BananaHero'
import BatHero from './BatHero'
import Petals from './Petals'
import RoboCatHero from './RoboCatHero'
import Scene3D from './Scene3D'
import SpellCircle from './SpellCircle'
import SpiderHero, { SpiderBackground } from './SpiderHero'
import TerminalBg from './TerminalBg'
import ThemeMenu from './ThemeMenu'
import ViewCount from './ViewCount'
import { data } from './data'
import { STYLES, useDarkTheme, useStyle, type Style } from './theme'

// Highlights beyond this count are tucked into a <details> toggle.
// They stay in the pre-rendered HTML, so crawlers still see them.
const HIGHLIGHTS_SHOWN = 4

// Largest angle (degrees) a [data-tilt] element leans towards the pointer.
const TILT_MAX = 10

// How long the loading screen covers a theme switch, in ms. Its fade-out in
// themes.css (theme-loader) lasts as long.
const LOADING_MS = 1000

const iconMap: Record<string, () => React.ReactElement> = {
  GitHub: GitHubIcon,
  LinkedIn: LinkedInIcon,
  Email: EmailIcon,
  X: XIcon,
  CV: DownloadIcon,
}

function GitHubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.604-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836a9.59 9.59 0 0 1 2.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z"/>
    </svg>
  )
}

function LinkedInIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
    </svg>
  )
}

function EmailIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2"/>
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
    </svg>
  )
}

function XIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.91-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  )
}

function DownloadIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7 10 12 15 17 10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  )
}

function ArrowUpRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9"/>
    </svg>
  )
}

function ChevronDownIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6"/>
    </svg>
  )
}

function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4"/>
      <line x1="12" y1="2" x2="12" y2="6"/>
      <line x1="12" y1="18" x2="12" y2="22"/>
      <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/>
      <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/>
      <line x1="2" y1="12" x2="6" y2="12"/>
      <line x1="18" y1="12" x2="22" y2="12"/>
      <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/>
      <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
    </svg>
  )
}

// Alien theme spores: left edge in %, seconds per rise, head start in seconds.
const SPORES = [[4, 19, 3], [11, 26, 17], [19, 22, 9], [33, 30, 21], [48, 24, 5], [62, 28, 14], [78, 21, 11], [87, 27, 24], [94, 18, 7]]

function background(style: Style, dark: boolean) {
  switch (style) {
    case 'anime':
      return <Petals dark={dark} />
    case 'spider':
      return <SpiderBackground />
    case 'alien':
      return (
        <div className="alien-bg" aria-hidden="true">
          {SPORES.map(([left, seconds, start]) => (
            <span key={left} style={{ left: `${left}%`, animationDuration: `${seconds}s`, animationDelay: `-${start}s` }} />
          ))}
        </div>
      )
    case 'robocat':
    case 'bat':
    case 'banana':
      return null // the sky in their CSS is enough
    default:
      return (
        <>
          <Scene3D dark={dark} />
          <TerminalBg />
        </>
      )
  }
}

function hero(style: Style, dark: boolean) {
  switch (style) {
    case 'anime':
      return <AnimeHero />
    case 'spider':
      return <SpiderHero />
    case 'alien':
      return <AlienHero />
    case 'robocat':
      return <RoboCatHero />
    case 'bat':
      return <BatHero />
    case 'banana':
      return <BananaHero />
    default:
      return <SpellCircle dark={dark} />
  }
}

// The anime theme adds a Japanese label to each section heading.
function HeadingJp({ children }: { children: string }) {
  return <span className="heading-jp" lang="ja" aria-hidden="true">{children}</span>
}

export default function App() {
  const [dark, toggleTheme] = useDarkTheme()
  const [style, chooseStyle] = useStyle()
  const anime = style === 'anime'
  const [loading, setLoading] = useState(false)
  const loadingTimer = useRef(0)
  const timelineRef = useRef<HTMLOListElement>(null)

  // Themes differ in layout, so a switch starts again from the top, with a
  // short loading screen in the new theme's colours over the change.
  const switchStyle = (next: Style) => {
    if (next === style) return
    chooseStyle(next)
    window.scrollTo(0, 0)
    setLoading(true)
    window.clearTimeout(loadingTimer.current)
    loadingTimer.current = window.setTimeout(() => setLoading(false), LOADING_MS)
  }

  // Experience thread: fill the timeline down to the reader's position (60%
  // of the viewport) and light each dot as the thread passes it. Sets CSS
  // variables and data-lit only, so React's markup is never touched.
  useEffect(() => {
    const list = timelineRef.current
    if (!list) return
    const items = [...list.querySelectorAll<HTMLElement>('.experience-item')]
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const NODE_TOP = 6 // matches .experience-item::before top / thread top
    let frame = 0

    const update = () => {
      frame = 0
      const last = items[items.length - 1]
      const end = last ? last.offsetTop : 0
      const reach = still ? end : window.innerHeight * 0.6 - list.getBoundingClientRect().top - NODE_TOP
      const px = Math.max(0, Math.min(end, reach))
      list.style.setProperty('--thread-px', `${px.toFixed(1)}px`)
      list.style.setProperty('--tip', px > 0 && px < end ? '1' : '0')
      for (const item of items) {
        if (item.offsetTop <= px) item.dataset.lit = ''
        else delete item.dataset.lit
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    if (still) return
    // Opening "more achievements" changes the list's height without a scroll.
    const observer = new ResizeObserver(schedule)
    observer.observe(list)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  // 3D tilt: any [data-tilt] element leans towards the pointer. One delegated
  // listener writes CSS variables; App.css turns them into the transform.
  // Skipped on touch devices and when the visitor prefers reduced motion.
  useEffect(() => {
    if (
      !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    let active: HTMLElement | null = null

    const reset = () => {
      if (!active) return
      for (const name of ['--rx', '--ry', '--mx', '--my']) {
        active.style.removeProperty(name)
      }
      active = null
    }

    const onMove = (e: PointerEvent) => {
      const el =
        e.target instanceof Element ? e.target.closest<HTMLElement>('[data-tilt]') : null
      if (el !== active) reset()
      if (!el) return
      active = el
      const rect = el.getBoundingClientRect()
      const px = (e.clientX - rect.left) / rect.width
      const py = (e.clientY - rect.top) / rect.height
      el.style.setProperty('--rx', `${((0.5 - py) * 2 * TILT_MAX).toFixed(2)}deg`)
      el.style.setProperty('--ry', `${((px - 0.5) * 2 * TILT_MAX).toFixed(2)}deg`)
      el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`)
      el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`)
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', reset)
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', reset)
      reset()
    }
  }, [])

  return (
    <>
      {background(style, dark)}
      <div className="theme-controls">
        <ThemeMenu style={style} onChoose={switchStyle} />
        <button
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {dark ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
      <div role="status">
        {loading && (
          <div className="theme-loader" key={style}>
            <span className="theme-loader-icon" aria-hidden="true" />
            Loading {STYLES.find((s) => s.id === style)?.label}…
          </div>
        )}
      </div>
      <main className="portfolio">
        {/* About */}
        <section className="section hero-section" aria-labelledby="about-name">
          <div className="hero-copy">
            <div className="about-header">
              <span className="avatar-3d" data-tilt>
                <img
                  className="about-avatar"
                  src="/avatar.webp"
                  alt={`Photo of ${data.name}`}
                  width={112}
                  height={140}
                />
              </span>
              <div>
                <h1 className="about-name" id="about-name">{data.name}</h1>
                <p className="about-title">{data.title}</p>
              </div>
            </div>
            <p className="about-bio">{data.bio}</p>
            <div className="cta-row">
              <a className="btn btn-primary" href={data.cv} download="ZayYarNaing-CV.pdf">
                <DownloadIcon />
                Download CV (PDF)
              </a>
              <a className="btn btn-outline" href={`mailto:${data.email}`}>
                <EmailIcon />
                Email me
              </a>
            </div>
          </div>
          {hero(style, dark)}
        </section>

        {/* Quick facts */}
        <section className="section section-compact section-facts" aria-labelledby="facts-heading">
          <h2 className="section-heading" id="facts-heading">Quick facts{anime && <HeadingJp>概要</HeadingJp>}</h2>
          <dl className="facts-list">
            {data.quickFacts.map((f) => (
              <div key={f.label} className="fact">
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Links */}
        <section className="section section-compact section-links" aria-labelledby="links-heading">
          <h2 className="section-heading" id="links-heading">Links{anime && <HeadingJp>リンク</HeadingJp>}</h2>
          <ul className="links-list">
            {data.links.map((link) => {
              const Icon = iconMap[link.label]
              return (
              <li key={link.label}>
                <span className="link-label">
                  {Icon && <Icon />}
                  {link.label}
                </span>
                <a
                  className="link-value"
                  href={link.href}
                  download={link.download ? 'ZayYarNaing-CV.pdf' : undefined}
                >
                  {link.display}
                </a>
              </li>
              )
            })}
          </ul>
        </section>

        {/* Built by me */}
        <section className="section section-compact section-projects" aria-labelledby="projects-heading">
          <h2 className="section-heading" id="projects-heading">Built by me{anime && <HeadingJp>作品</HeadingJp>}</h2>
          <ul className="projects-grid">
            {data.projects.map((p, index) => (
              <li key={p.href}>
                <a className="project-tile" data-tilt href={p.href} target="_blank" rel="noopener noreferrer">
                  <span className={`project-art project-art-${index}`} aria-hidden="true">
                    <span className="project-art-grid" />
                    {index === 0 ? (
                      <span className="mini-stack"><span /><span /><span>{'</>'}</span></span>
                    ) : index === 1 ? (
                      <span className="mini-terminal"><span>● ● ●</span><strong>:wq<span className="mini-cursor">▌</span></strong><small>vim / type / repeat</small></span>
                    ) : (
                      <span className="mini-cards"><span>+4</span><span>↻</span><span>+10</span></span>
                    )}
                    <span className="project-art-number">0{index + 1}</span>
                  </span>
                  <span className="project-tile-head">
                    <span className="project-tile-name">{p.name}</span>
                    <ArrowUpRightIcon />
                  </span>
                  <span className="project-tile-url">{p.href.replace(/^https:\/\//, '')}</span>
                  <span className="project-tile-desc">{p.description}</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Experience */}
        <section className="section section-experience" aria-labelledby="experience-heading">
          <h2 className="section-heading section-heading-ruled" id="experience-heading">Experience{anime && <HeadingJp>経歴</HeadingJp>}</h2>
          <ol className="experience-list" ref={timelineRef}>
            {data.experience.map((job) => {
              const current = job.period.includes('Present')
              const shown = job.highlights.slice(0, HIGHLIGHTS_SHOWN)
              const more = job.highlights.slice(HIGHLIGHTS_SHOWN)
              return (
              <li
                key={`${job.company}-${job.role}`}
                className={`experience-item${current ? ' is-current' : ''}`}
              >
                <div className="experience-header">
                  <h3 className="experience-role">{job.role}</h3>
                  <span className="experience-period">
                    {current && <span className="experience-badge">Current</span>}
                    {job.period}
                  </span>
                </div>
                <p className="experience-meta">
                  <span className="experience-company">{job.company}</span>
                  <span className="experience-location">{job.location}</span>
                </p>
                <ul className="experience-highlights">
                  {shown.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                {more.length > 0 && (
                  <details className="experience-more">
                    <summary>
                      <span className="experience-more-count">+{more.length}</span>
                      <span>more achievements</span>
                      <ChevronDownIcon />
                      <span className="experience-more-rule" aria-hidden="true" />
                    </summary>
                    <ul className="experience-highlights">
                      {more.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </li>
              )
            })}
          </ol>
        </section>

        {/* Skills */}
        <section className="section section-skills" aria-labelledby="skills-heading">
          <h2 className="section-heading section-heading-ruled" id="skills-heading">Skills{anime && <HeadingJp>技術</HeadingJp>}</h2>
          <dl className="skills-list">
            {data.skills.map((group) => (
              <div key={group.group} className="skill-group">
                <dt className="skill-group-label">{group.group}</dt>
                <dd className="skill-tags">
                  {group.items.map((item) => (
                    <span key={item} className="tag">{item}</span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <footer className="footer">
          <ViewCount />
          <p>© {new Date().getFullYear()} {data.name}</p>
          <p>
            <a href="https://github.com/ZayYarNaing98/zay007.dev" target="_blank" rel="noopener noreferrer">View Source on GitHub</a>
            {' · '}Built with{' '}
            <a href="https://claude.ai/code" target="_blank" rel="noopener noreferrer">Claude Code</a>
          </p>
        </footer>
      </main>
    </>
  )
}
