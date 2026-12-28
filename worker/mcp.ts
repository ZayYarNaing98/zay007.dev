import { inputSchema, portfolio } from '../src/portfolio'
import { serverInfo } from './discovery'

// Stateless Streamable HTTP. All five tools read public data and take no arguments.
const current = '2026-07-28'
const legacy = ['2025-11-25', '2025-06-18', '2025-03-26']
const versions = [current, ...legacy]
const capabilities = { tools: { listChanged: false } }
const tools = portfolio.map(({ name, title, description, schema }) => ({
  name, title, description, inputSchema, outputSchema: schema,
  annotations: { readOnlyHint: true, openWorldHint: false },
}))

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

const maxBytes = 64 * 1024

async function readMessage(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let bytes = 0
  let text = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) return JSON.parse(text + decoder.decode()) as unknown
    bytes += value.byteLength
    if (bytes > maxBytes) {
      await reader.cancel()
      throw new RangeError()
    }
    text += decoder.decode(value, { stream: true })
  }
}

export async function handleMcp(request: Request): Promise<Response> {
  const { method, headers } = request
  const origin = headers.get('Origin')
  if (origin !== null && origin !== new URL(request.url).origin) {
    return new Response(null, { status: 403 })
  }
  if (method !== 'POST') {
    return new Response(null, { status: 405, headers: { Allow: 'POST' } })
  }
  if (headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return new Response(null, { status: 415 })
  }

  let id: string | number | null = null
  const reply = (payload: object, status = 200) => Response.json(
    { jsonrpc: '2.0', id, ...payload }, { status, headers: { 'Cache-Control': 'no-store' } },
  )
  const fail = (code: number, message: string, status = 400, data?: object) =>
    reply({ error: { code, message, data } }, status)

  let message: unknown
  try {
    message = request.body && await readMessage(request.body)
  } catch (error) {
    if (error instanceof RangeError) return new Response(null, { status: 413 })
    return fail(-32700, 'Parse error')
  }
  if (!isObject(message) || message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
    return fail(-32600, 'Invalid request')
  }
  if (typeof message.id === 'string' || (typeof message.id === 'number' && Number.isSafeInteger(message.id))) {
    id = message.id
  } else if (message.id !== undefined) {
    return fail(-32600, 'Invalid request ID')
  }

  const rpc = message.method
  const params = message.params === undefined ? {} : message.params
  if (!isObject(params)) return fail(-32602, 'Invalid parameters')
  const version = headers.get('MCP-Protocol-Version')
  const metaVersion = isObject(params._meta) ? params._meta['io.modelcontextprotocol/protocolVersion'] : undefined
  const modern = version === current
  if (version !== null && !versions.includes(version)) {
    return fail(-32022, 'Unsupported protocol version', 400, { supported: versions, requested: version })
  }
  if ((modern || metaVersion !== undefined) && (
    version !== metaVersion || headers.get('Mcp-Method') !== rpc ||
    (rpc === 'tools/call' && headers.get('Mcp-Name') !== params.name)
  )) {
    return fail(-32020, 'MCP headers do not match the request body')
  }
  if (id === null) return new Response(null, { status: 202 })

  const ok = (result: object) => reply({ result: modern ? { resultType: 'complete', ...result } : result })
  switch (rpc) {
    case 'server/discover':
      return ok({
        supportedVersions: versions, capabilities,
        _meta: { 'io.modelcontextprotocol/serverInfo': serverInfo },
      })
    case 'initialize': {
      const requested = params.protocolVersion
      const protocolVersion = typeof requested === 'string' && legacy.includes(requested)
        ? requested : legacy[0]
      return ok({ protocolVersion, capabilities, serverInfo })
    }
    case 'ping':
      return ok({})
    case 'tools/list':
      return ok({ tools })
    case 'tools/call': {
      const tool = portfolio.find(item => item.name === params.name)
      if (!tool) return fail(-32602, 'Unknown tool', modern ? 400 : 200)
      const args = params.arguments
      if (args !== undefined && (!isObject(args) || Object.keys(args).length > 0)) {
        return fail(-32602, 'This tool takes no arguments', modern ? 400 : 200)
      }
      return ok({
        content: [{ type: 'text', text: JSON.stringify(tool.value) }],
        structuredContent: tool.value,
      })
    }
    default:
      return fail(-32601, 'Method not found', modern ? 404 : 200)
  }
}
