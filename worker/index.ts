import { data } from '../src/data'
import { discoveryLinks, discoveryResponse } from './discovery'
import { handleMcp } from './mcp'

interface ViewsService {
  get(): Promise<number>
  hit(): Promise<number>
}

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> }
  /** Service binding to the views-counter Worker (see views-counter/). */
  VIEWS: ViewsService
}

// Only explicit Markdown requests opt in. An ordinary browser's */* stays HTML.
function wantsMarkdown(accept: string) {
  let markdown = 0
  let html = 0
  for (const item of accept.toLowerCase().split(',')) {
    const [type, ...params] = item.split(';').map(part => part.trim())
    const q = Number(params.find(param => param.startsWith('q='))?.slice(2) ?? 1)
    if (!(q > 0 && q <= 1)) continue
    if (type === 'text/markdown') markdown = Math.max(markdown, q)
    if (type === 'text/html' || type === 'text/*') html = Math.max(html, q)
  }
  return markdown > 0 && markdown >= html
}

async function homepage(request: Request, env: Env) {
  const markdown = wantsMarkdown(request.headers.get('Accept') ?? '')
  const asset = markdown ? new Request(new URL('/llms.txt', request.url), request) : request
  const response = await env.ASSETS.fetch(asset)
  // A missing build artifact can otherwise fall back to the SPA's index.html.
  if (markdown && response.ok && response.headers.get('Content-Type')?.includes('text/html')) {
    return new Response(null, { status: 503 })
  }
  const headers = new Headers(response.headers)
  headers.append('Vary', 'Accept')
  headers.append('Link', discoveryLinks)
  if (markdown && response.ok) headers.set('Content-Type', 'text/markdown; charset=utf-8')
  return new Response(response.body, { status: response.status, headers })
}

async function handleViews(request: Request, env: Env): Promise<Response> {
  const headers = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  if (request.method !== 'GET' && request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...headers, Allow: 'GET, POST' },
    })
  }
  try {
    const views = request.method === 'POST' ? await env.VIEWS.hit() : await env.VIEWS.get()
    return new Response(JSON.stringify({ views }), { headers })
  } catch {
    return new Response(JSON.stringify({ error: 'Counter unavailable' }), { status: 503, headers })
  }
}

export default {
  fetch(request: Request, env: Env): Promise<Response> | Response {
    const url = new URL(request.url)
    if (url.hostname.endsWith('.workers.dev')) {
      return Response.redirect(data.url + url.pathname + url.search, 301)
    }
    const path = url.pathname
    if (path === '/api/views') return handleViews(request, env)
    if (path === '/mcp') return handleMcp(request)
    if (path === '/' && (request.method === 'GET' || request.method === 'HEAD')) {
      return homepage(request, env)
    }
    // Reserve machine-readable routes before the static SPA fallback.
    if (path === '/api' || path.startsWith('/api/') || path.startsWith('/.well-known/') ||
        path.startsWith('/mcp/') || path === '/openapi.json') {
      return discoveryResponse(path, request.method)
    }
    return env.ASSETS.fetch(request)
  },
}
