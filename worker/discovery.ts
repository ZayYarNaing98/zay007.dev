import { data } from '../src/data'
import { portfolio } from '../src/portfolio'

const site = data.url
const domain = new URL(site).hostname
const version = '1.0.0'
export const serverInfo = {
  name: domain.split('.').reverse().join('.') + '/portfolio',
  title: data.name + ' portfolio',
  version,
}

export const discoveryLinks = [
  '</llms.txt>; rel="describedby"; type="text/plain"',
  '</.well-known/api-catalog>; rel="api-catalog"',
  '</.well-known/ai-catalog.json>; rel="ai-catalog"',
  '</openapi.json>; rel="service-desc"',
  '</api>; rel="service-doc"',
].join(', ')

const apiDocs = [
  '# ' + serverInfo.title + ' API',
  '',
  'Public, read-only JSON. Send GET requests without authentication.',
  '',
  ...portfolio.map(({ path, description }) => `- [${path}](${site}${path}) — ${description}`),
  '',
  `[OpenAPI](${site}/openapi.json) · [Status](${site}/api/health) · [MCP server card](${site}/mcp/server-card)`,
  '',
  '## Search',
  '',
  `[Search for AWS experience](${site}/.well-known/search?q=AWS%20experience)`,
  '',
  'Send GET /.well-known/search?q={query} with up to 256 URL-encoded keyword characters.',
  'Alternatively, send QUERY with text/plain or an application/json body such as `{"q":"AWS"}`.',
  'Results are ranked Markdown excerpts with links to the public portfolio or original project.',
  '',
].join('\n')

const openapi = {
  openapi: '3.1.0',
  info: { title: serverInfo.title + ' API', version },
  servers: [{ url: site }],
  paths: Object.fromEntries(portfolio.map(({ path, name, description, schema }) => [
    path, {
      get: {
        operationId: name, summary: description,
        responses: { '200': { description, content: { 'application/json': { schema } } } },
      },
    },
  ])),
}

const apiCatalog = {
  linkset: [{
    anchor: site + '/api',
    'service-desc': [{ href: site + '/openapi.json', type: 'application/json' }],
    'service-doc': [{ href: site + '/api', type: 'text/markdown' }],
    status: [{ href: site + '/api/health', type: 'application/json' }],
  }],
}

const cardType = 'application/mcp-server-card+json'
const serverCard = {
  $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
  ...serverInfo,
  description: 'Read public profile, work history, technical skills, projects and CV link.',
  remotes: [{ type: 'streamable-http', url: site + '/mcp' }],
}

const skillPath = '/.well-known/agent-skills/portfolio/SKILL.md'
const skillDescription = `Use when summarizing ${data.name}’s experience or finding projects, skills and CV.`
const skill = `---
name: portfolio
description: ${skillDescription}
---

# Read ${data.name}’s portfolio

Use the public JSON endpoints below. They take no parameters or credentials.
Fetch only the sections needed to answer the question.

${portfolio.map(({ path, description }) => `- ${site}${path} — ${description}`).join('\n')}

For a complete overview, request ${site}/ with Accept: text/markdown.
For a keyword search, send GET ${site}/.well-known/search?q={query} with URL-encoded keywords.
Cite the relevant project or portfolio link. Preserve the published dates and
distinguish overlapping roles. Do not infer availability or proficiency levels.
`

async function skillIndex() {
  // Digest the exact UTF-8 bytes served at skillPath, including the final newline.
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(skill))
  const hex = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('')
  return {
    $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
    skills: [{
      name: 'portfolio', type: 'skill-md', description: skillDescription,
      url: skillPath, digest: 'sha256:' + hex,
    }],
  }
}

const manifest = {
  specVersion: '1.0',
  host: { displayName: serverInfo.title },
  entries: [
    {
      identifier: `urn:air:${domain}:portfolio:mcp`, displayName: serverInfo.title + ' MCP',
      type: cardType, url: site + '/mcp/server-card',
    },
    {
      identifier: `urn:air:${domain}:portfolio:api`, displayName: serverInfo.title + ' API',
      type: 'application/json', url: site + '/openapi.json',
    },
  ],
}

const markdown = 'text/markdown; charset=utf-8'
const documents = new Map<string, { body: unknown, type?: string }>([
  ['/api', { body: apiDocs, type: markdown }],
  ['/api/health', { body: { status: 'ok' } }],
  ['/openapi.json', { body: openapi }],
  ['/.well-known/api-catalog', { body: apiCatalog, type: 'application/linkset+json' }],
  ['/.well-known/ai-catalog.json', { body: manifest, type: 'application/ai-catalog+json' }],
  ['/.well-known/ard.json', { body: manifest, type: 'application/ai-catalog+json' }],
  ['/mcp/server-card', { body: serverCard, type: cardType }],
  [skillPath, { body: skill, type: markdown }],
])
for (const { path, value } of portfolio) documents.set(path, { body: value })

export async function discoveryResponse(path: string, method: string) {
  const index = path === '/.well-known/agent-skills/index.json'
  const doc = documents.get(path)
  if (!doc && !index) return new Response(null, { status: 404 })

  const headers = new Headers({ 'Access-Control-Allow-Origin': '*' })
  if (method === 'OPTIONS') {
    headers.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS')
    return new Response(null, { status: 204, headers })
  }
  if (method !== 'GET' && method !== 'HEAD') {
    headers.set('Allow', 'GET, HEAD, OPTIONS')
    return new Response(null, { status: 405, headers })
  }

  headers.set('Content-Type', doc?.type ?? 'application/json')
  headers.set('Cache-Control', path === '/api/health' ? 'no-store' : 'public, max-age=3600')
  if (method === 'HEAD') return new Response(null, { headers })
  const value = index ? await skillIndex() : doc?.body
  return new Response(typeof value === 'string' ? value : JSON.stringify(value), { headers })
}
