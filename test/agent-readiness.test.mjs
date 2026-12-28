import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'
import worker from '../dist/zay007_dev/index.js'

const site = 'https://zayarnaing.com'
const asset = file => new URL('../dist/client/' + file, import.meta.url)
const read = file => readFileSync(asset(file), 'utf8')
const { assets } = JSON.parse(readFileSync(new URL('../dist/zay007_dev/wrangler.json', import.meta.url), 'utf8'))

// Model the built asset binding, including the configured missing-page behavior.
const env = {
  ASSETS: {
    fetch(request) {
      const pathname = new URL(request.url).pathname
      const path = pathname === '/404' ? '404.html' : pathname.slice(1) || 'index.html'
      const missing = !existsSync(asset(path))
      const notFound = missing && assets.not_found_handling === '404-page'
      const file = missing ? (notFound ? '404.html' : 'index.html') : path
      return new Response(request.method === 'HEAD' ? null : readFileSync(asset(file)), {
        status: notFound ? 404 : 200,
        headers: { 'Content-Type': file.endsWith('.html') ? 'text/html' : 'text/plain', Vary: 'Accept-Encoding' },
      })
    },
  },
  VIEWS: { get: () => 8, hit: () => 9 },
}
const send = (path, init) => worker.fetch(new Request(new URL(path, site), init), env)
const json = async (path, type = 'application/json') => {
  const response = await send(path)
  assert.equal(response.status, 200, path)
  assert.equal(response.headers.get('content-type').split(';')[0], type, path)
  return response.json()
}

test('crawler policy, sitemap and Markdown reflect the public portfolio', () => {
  const robots = read('robots.txt')
  assert.match(robots, /User-agent: GPTBot/)
  assert.match(robots, /Content-Signal: search=yes, ai-input=yes, ai-train=no/)
  assert.ok(robots.includes('Sitemap: ' + site + '/sitemap.xml'))
  assert.ok(read('sitemap.xml').includes('<loc>' + site + '/</loc>'))
  assert.ok(read('llms.txt').includes(site + '/zayarnaing-cv.pdf'))
})

test('homepage content negotiation, discovery links and cache variants', async () => {
  for (const [accept, markdown] of [
    ['*/*', false], ['text/html, */*;q=0.8', false], ['text/markdown;q=0', false],
    ['text/html, text/markdown;q=0.5', false], ['text/markdown', true],
    ['text/markdown, text/html;q=0.8', true],
  ]) {
    const response = await send('/?test=1', { headers: { accept } })
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('content-type').split(';')[0], markdown ? 'text/markdown' : 'text/html')
    assert.equal(await response.text(), read(markdown ? 'index.md' : 'index.html'))
    assert.match(response.headers.get('vary'), /Accept-Encoding, Accept/)
    assert.match(response.headers.get('link'), /<\/.well-known\/api-catalog>; rel="api-catalog"/)
    assert.match(response.headers.get('link'), /rel="ai-catalog"/)
  }
  const head = await send('/', { method: 'HEAD', headers: { accept: 'text/markdown' } })
  assert.equal(head.body, null)
  assert.match(head.headers.get('content-type'), /^text\/markdown/)
})

const searchPath = '/.well-known/search'
const search = q => send(searchPath + '?q=' + encodeURIComponent(q))

test('HTML and Markdown advertise the same usable search endpoint', async () => {
  const html = await (await send('/')).text()
  const markdown = await (await send('/', { headers: { accept: 'text/markdown' } })).text()
  const fields = Object.fromEntries(
    [...html.split('</head>')[0].matchAll(/<meta name="agent:(\w+)" content="([^"]+)"/g)]
      .map(([, key, value]) => [key, value]),
  )
  assert.equal(fields.endpoint, site + searchPath + '?q={query}')
  assert.equal(fields.method, 'GET')
  assert.match(fields.instructions, /keywords/)
  assert.match(await (await send(fields.documentation)).text(), /## Search/)
  assert.ok(markdown.startsWith('---\nagent:\n'))
  for (const [key, value] of Object.entries(fields)) {
    assert.ok(markdown.includes(`  ${key}: ${JSON.stringify(value)}\n`))
  }
  assert.ok(markdown.endsWith('---\n\n' + read('llms.txt')))
  assert.match(read('llms.txt'), /^# /)
})

test('keyword search ranks matching experience and includes source links and excerpts', async () => {
  const response = await search('AWS experience')
  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type'), /^text\/markdown/)
  assert.match(response.headers.get('accept-query'), /text\/plain/)
  const text = await response.text()
  assert.match(text, /^# Search results\n\n## \[DevOps Engineer at Hivelocity/)
  assert.ok(text.includes(site + '/#experience-heading'))
  assert.match(text, /platforms on AWS/)
  assert.match(text, /Infrastructure/)
  assert.doesNotMatch(text, /Leaptechnology/)
  assert.equal(await (await search('What experience does ZayYarNaing have with aws?')).text(), text)
  assert.match(await (await search('DevOps skills')).text(), /^# Search results\n\n## \[Infrastructure/)
  assert.ok((await (await search('Vim')).text()).includes('[Vim TypeTutor](https://vim.zayarnaing.com/)'))
  assert.match(await (await search('CI/CD')).text(), /CI\/CD & Observability/)
  assert.match(await (await search('Yangon')).text(), /Quick facts/)
  assert.match(await (await search('résumé')).text(), /zayarnaing-cv\.pdf/)
  assert.match(await (await search('projects')).text(), /Vim TypeTutor/)
  assert.match(await (await search('zxq987 experience')).text(), /No matching portfolio entries/)
})

test('search probes, missing keywords and no matches stay Markdown and never echo input', async () => {
  for (const path of [searchPath, searchPath + '?q=%20', searchPath + '?q=zxq987%0A%23badquery']) {
    const response = await send(path)
    assert.equal(response.status, 200)
    assert.match(response.headers.get('content-type'), /^text\/markdown/)
    const text = await response.text()
    assert.match(text, /^# Search results\n\n(Supply keywords|No matching)/)
    assert.doesNotMatch(text, /zxq987|badquery|<!doctype/i)
  }
  assert.equal((await search('a'.repeat(257))).status, 400)
  assert.equal((await send(searchPath, { method: 'HEAD' })).body, null)
  assert.equal((await send(searchPath, { method: 'OPTIONS' })).status, 204)
  assert.equal((await send(searchPath, { method: 'POST' })).status, 405)
})

test('QUERY supports both advertised formats and rejects invalid bodies', async () => {
  const query = (type, body) => send(searchPath, {
    method: 'QUERY', headers: { 'Content-Type': type }, body,
  })
  const expected = await (await search('Terraform')).text()
  assert.match(expected, /infrastructure diagrams/)
  assert.equal(await (await query('text/plain; charset=utf-8', 'Terraform')).text(), expected)
  assert.equal(await (await query('application/json', '{"q":"Terraform"}')).text(), expected)
  assert.equal((await query('application/json', '{')).status, 400)
  assert.equal((await query('application/json', '{"q":123}')).status, 400)
  assert.equal((await query('text/html', 'test')).status, 415)
  assert.equal((await query('text/plain', 'x'.repeat(4097))).status, 413)
})

test('API catalog points to public documentation, an OpenAPI description and status', async () => {
  const { linkset: [api] } = await json('/.well-known/api-catalog', 'application/linkset+json')
  assert.equal(api.anchor, site + '/api')
  assert.ok((await send(api['service-doc'][0].href)).headers.get('content-type').startsWith('text/markdown'))
  const spec = await json(api['service-desc'][0].href)
  assert.equal(Object.keys(spec.paths).length, 5)
  assert.deepEqual(await json(api.status[0].href), { status: 'ok' })
  for (const path of Object.keys(spec.paths)) {
    assert.equal((await send(path, { method: 'POST' })).status, 405)
  }
})

test('skill digest covers the bytes served, including line endings', async () => {
  const index = await json('/.well-known/agent-skills/index.json')
  const [skill] = index.skills
  const doc = await send(skill.url)
  assert.match(doc.headers.get('content-type'), /^text\/markdown/)
  const bytes = Buffer.from(await doc.arrayBuffer())
  assert.equal(skill.digest, 'sha256:' + createHash('sha256').update(bytes).digest('hex'))
  assert.ok(bytes.toString().startsWith('---\nname: ' + skill.name + '\n'))
})

function mcp(method, params = {}, headers = {}, id = 1) {
  return send('/mcp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...headers },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
  })
}

test('ARD discovers an MCP server whose five tools match the OpenAPI endpoints', async () => {
  const catalog = await json('/.well-known/ai-catalog.json', 'application/ai-catalog+json')
  const entry = catalog.entries.find(item => item.type === 'application/mcp-server-card+json')
  const card = await json(entry.url, entry.type)
  assert.equal(card.remotes[0].url, site + '/mcp')
  const protocolVersion = '2025-11-25'
  const init = await (await mcp('initialize', { protocolVersion })).json()
  assert.equal(init.result.protocolVersion, protocolVersion)
  assert.equal(init.result.serverInfo.name, card.name)
  const notice = await send('/mcp', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
  })
  assert.equal(notice.status, 202)
  const headers = { 'MCP-Protocol-Version': protocolVersion }
  const { result: { tools } } = await (await mcp('tools/list', {}, headers)).json()
  const { paths } = await json('/openapi.json')
  assert.equal(tools.length, 5)
  for (const [path, { get }] of Object.entries(paths)) {
    const tool = tools.find(t => t.name === get.operationId)
    assert.equal(tool.annotations.readOnlyHint, true)
    const call = await mcp('tools/call', { name: tool.name, arguments: {} }, headers, tool.name)
    const { result, id } = await call.json()
    assert.equal(id, tool.name)
    assert.deepEqual(result.structuredContent, await json(path))
    assert.deepEqual(JSON.parse(result.content[0].text), result.structuredContent)
  }
})

test('per-request MCP discovery and tool calls validate protocol and name headers', async () => {
  const version = '2026-07-28'
  const _meta = {
    'io.modelcontextprotocol/protocolVersion': version,
    'io.modelcontextprotocol/clientInfo': { name: 'test', version: '1' },
    'io.modelcontextprotocol/clientCapabilities': {},
  }
  const headers = { 'MCP-Protocol-Version': version, 'Mcp-Method': 'server/discover' }
  const discover = await (await mcp('server/discover', { _meta }, headers)).json()
  assert.ok(discover.result.supportedVersions.includes(version))
  const params = { _meta, name: 'get_resume_link' }
  assert.equal((await mcp('tools/call', params, headers)).status, 400)
  const call = await mcp('tools/call', params, { ...headers, 'Mcp-Method': 'tools/call', 'Mcp-Name': params.name })
  const { result } = await call.json()
  assert.equal(result.resultType, 'complete')
  assert.deepEqual(result.structuredContent, await json('/api/resume'))
})

test('MCP rejects invalid requests and never exposes the view counter', async () => {
  assert.equal((await send('/mcp')).status, 405)
  assert.equal((await mcp('ping', {}, { Origin: 'https://example.org' })).status, 403)
  assert.equal((await mcp('ping', {}, { 'MCP-Protocol-Version': 'unknown' })).status, 400)
  assert.equal((await mcp('tools/list', {}, { 'Content-Type': 'text/plain' })).status, 415)
  assert.equal((await mcp('ping', { test: 'x'.repeat(65536) })).status, 413)
  for (const params of [{ name: 'hit' }, { name: 'get_profile', arguments: { update: true } }]) {
    assert.equal((await (await mcp('tools/call', params)).json()).error.code, -32602)
  }
})

test('missing pages and assets return 404 without redirecting to the portfolio', async () => {
  assert.equal(assets.not_found_handling, '404-page')
  assert.equal(assets.run_worker_first, true)
  for (const path of ['/about', '/unknown/nested/page?ref=test', '/assets/missing.js', '/404', '/404/', '/404.html']) {
    const response = await send(path)
    assert.equal(response.status, 404, path)
    assert.equal(response.headers.get('location'), null)
    const html = await response.text()
    assert.match(html, /<h1>Page not found<\/h1>/)
    assert.match(html, /name="robots" content="noindex"/)
    assert.match(html, /href="\/"/)
    assert.doesNotMatch(html, /<script|id="root"/)
  }
  const head = await send('/missing', { method: 'HEAD' })
  assert.equal(head.status, 404)
  assert.equal(head.body, null)
})

test('preserve static assets, counters and redirects while keeping HTML off discovery paths', async () => {
  for (const path of ['/.well-known/missing', '/api/missing', '/mcp/missing']) {
    const response = await send(path)
    assert.equal(response.status, 404)
    assert.equal(response.body, null)
  }
  for (const path of ['robots.txt', 'sitemap.xml', 'llms.txt', 'favicon.svg', 'zayarnaing-cv.pdf']) {
    const response = await send('/' + path)
    assert.equal(response.status, 200)
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), readFileSync(asset(path)))
  }
  assert.deepEqual(await json('/api/views'), { views: 8 })
  assert.deepEqual(await (await send('/api/views', { method: 'POST' })).json(), { views: 9 })
  const redirect = await send('https://portfolio.workers.dev/foo?bar=baz')
  assert.equal(redirect.headers.get('location'), site + '/foo?bar=baz')
})
