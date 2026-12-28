import { data, plainBio } from '../src/data'
import { readBody } from './read-body'

function words(text: string) {
  return text.normalize('NFKD').toLowerCase()
    .replace(/\p{M}/gu, '').replace(/\.js\b/g, '')
    .match(/[\p{L}\p{N}]+/gu) ?? []
}

const stopWords = new Set(words('a an and are at by did do does for from has have in is no of on or the to what where which with you your'))

// One small index per Worker isolate. Keep highlights separate so a matching
// achievement can be quoted without returning the entire employment history.
function entry(section: string, title: string, href: string, lines: string[], aliases = '') {
  return {
    title, url: new URL(href, data.url).href,
    section: new Set(words(section)),
    heading: new Set(words(title + ' ' + aliases)),
    text: new Set(words(lines.join(' '))),
    lines: lines.map(line => ({ line, terms: new Set(words(line)) })),
  }
}

const index = [
  entry('about profile', `${data.name} — ${data.title}`, '#about-name', [plainBio()]),
  entry('profile', 'Quick facts', '#facts-heading', data.quickFacts.map(f => `${f.label} — ${f.value}`)),
  ...data.projects.map(p => entry('projects project', p.name, p.href, [p.description])),
  ...data.experience.map(job => entry('experience work employment',
    `${job.role} at ${job.company}`, '#experience-heading',
    [`${job.period} · ${job.location}`, ...job.highlights])),
  ...data.skills.map(group => entry('skills skill technical technologies', group.group,
    '#skills-heading', [group.items.join(', ')],
    /^(Infrastructure|CI\/CD)/.test(group.group) ? 'DevOps' : '')),
  ...data.links.map(link => entry(link.download ? 'resume links' : 'contact links',
    link.label, link.href, [link.display])),
]

function search(query: string) {
  if (!query.trim()) return `Supply keywords in q. [Search examples](${data.url}/api#search)`
  const keywords = [...new Set(words(query))].filter(word => !stopWords.has(word))
  const terms = keywords.filter(word => keywords.length === 1 || word !== data.name.toLowerCase())

  const hits = (tokens: Set<string>) => terms.filter(term => tokens.has(term)).length
  const ranked = index.map(item => {
    const matched = terms.filter(term => item.heading.has(term) || item.text.has(term)).length
    const coverage = terms.filter(term =>
      item.heading.has(term) || item.text.has(term) || item.section.has(term)).length
    return { item, matched, coverage, titleHits: hits(item.heading) }
  })

  // A section word alone can list a category. In "AWS experience", it should
  // boost relevant jobs without returning every other employer.
  const results = ranked
    .filter(result => result.matched > 0 || (terms.length > 0 && result.coverage === terms.length))
    .sort((a, b) => b.coverage - a.coverage || b.titleHits - a.titleHits)
    .slice(0, 6)
    .map(({ item }) => {
      const excerpts = item.lines
        .map(({ line, terms }) => ({ line, score: hits(terms) }))
        .filter(part => part.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 2)
        .map(part => part.line)
      const snippet = excerpts.length ? excerpts.join(' ') : item.lines[0].line
      return `## [${item.title}](${item.url})\n\n${snippet}`
    })

  return results.join('\n\n') || 'No matching portfolio entries. Try a different keyword.'
}

const methods = 'GET, HEAD, QUERY, OPTIONS'
const contentTypes = ['text/plain', 'application/json']

export async function handleSearch(request: Request, url: URL) {
  const headers = new Headers({
    'Accept-Query': contentTypes.join(', '),
    'Content-Type': 'text/markdown; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
  })
  if (request.method === 'OPTIONS') {
    headers.set('Access-Control-Allow-Methods', methods)
    headers.set('Access-Control-Allow-Headers', 'Content-Type')
    return new Response(null, { status: 204, headers })
  }

  let query = url.searchParams.get('q') ?? ''
  if (request.method === 'QUERY') {
    const type = request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()
    if (!type || !contentTypes.includes(type)) {
      return new Response('Use text/plain or application/json.', { status: 415, headers })
    }
    try {
      const body = request.body ? await readBody(request.body, 4096) : ''
      query = type === 'text/plain' ? body : JSON.parse(body)?.q
      if (typeof query !== 'string') throw new TypeError()
    } catch (error) {
      return new Response('Invalid search body.', { status: error instanceof RangeError ? 413 : 400, headers })
    }
  } else if (request.method !== 'GET' && request.method !== 'HEAD') {
    headers.set('Allow', methods)
    return new Response(null, { status: 405, headers })
  }

  const head = request.method === 'HEAD'
  if (query.length > 256) {
    return new Response(head ? null : 'Use up to 256 characters.', { status: 400, headers })
  }
  return new Response(head ? null : `# Search results\n\n${search(query)}\n`, { headers })
}
