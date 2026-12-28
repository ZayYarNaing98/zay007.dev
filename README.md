# ZayYarNaing — Portfolio

Personal portfolio site for **ZayYarNaing**, Software Engineer & Infrastructure Engineer.

Live: [zayarnaing.com](https://zayarnaing.com)  
Source: [github.com/ZayYarNaing98/zay007.dev](https://github.com/ZayYarNaing98/zay007.dev.git)

## Stack

- **React 19** + **TypeScript**
- **Vite 8** — build tool & dev server
- **Cloudflare Workers** — static assets, portfolio API and MCP
- Built with [Claude Code](https://claude.ai/code)

## Features

- Animated Linux terminal background (`zayyarnaing@zay007:~$`)
- Eight themes to pick from, each with its own layout, animation and tab icon: Mystic (default), Anime, Spider, Alien, Doomsday, Bat, Banana and Frost
- Dark / light mode for both, following the system setting
- Fully responsive — mobile, tablet, desktop
- Monospace design with purple accent theme

## Development

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + build → dist/
npm run lint       # eslint
npm test           # production build and Worker integration tests
npm run preview    # preview production build
```

## Update Content

Edit `src/data.ts` to update the site, Markdown, public API and agent tools together.
The build creates `llms.txt`, the sitemap and the HTML and Markdown versions of the homepage.

## Agent access

The homepage serves HTML by default and Markdown for `Accept: text/markdown`.
Both versions advertise the catalogs in HTTP `Link` headers. The crawler policy in
`public/robots.txt` allows search and AI input and opts out of training.

| Resource | Path |
| --- | --- |
| Keyword search | `/.well-known/search?q=AWS%20experience` |
| API documentation and OpenAPI description | `/api`, `/openapi.json` |
| Public JSON | `/api/profile`, `/api/projects`, `/api/experience`, `/api/skills`, `/api/resume` |
| API catalog and agent manifest | `/.well-known/api-catalog`, `/.well-known/ai-catalog.json` |
| Skill index and instructions | `/.well-known/agent-skills/index.json`, `/.well-known/agent-skills/portfolio/SKILL.md` |
| Streamable HTTP MCP endpoint and server card | `/mcp`, `/mcp/server-card` |

The five tools in `src/portfolio.ts` read public information without credentials or
arguments. They run over MCP and in browsers with WebMCP support. The view
counter remains separate.

### Search for Agents

The Worker searches the public profile, facts, links, projects, jobs and skills
from `src/data.ts`. It returns up to six ranked Markdown excerpts with source links.
The HTML meta tags and Markdown front matter both point to this endpoint.
No separate search service or dashboard setting is needed.

```bash
curl --get https://zayarnaing.com/.well-known/search --data-urlencode 'q=AWS experience'
```

Use up to 256 characters. The endpoint also accepts HTTP `QUERY` with a plain
text body or a JSON object such as `{"q":"Terraform"}`. A search with no matches
returns a Markdown message and HTTP 200.

## Deploy and verify

The [production workflow](.github/workflows/deploy.yml) deploys the counter and
the site Worker on `production-*` tags. For a direct release from an authenticated
machine with the existing `views-counter` service, run `npm run deploy`.
The Worker must run before static assets to handle content negotiation and
discovery routes.

After the manifest is live, import [agent-discovery.zone](docs/agent-discovery.zone)
into the `zayarnaing.com` DNS zone once. It advertises the catalog host through
DNS-AID. In the Cloudflare dashboard, the equivalent single DNS-only record
has type `SVCB`, name `_index._agents`, priority `1`, target `zayarnaing.com.`,
parameters `alpn="h2"` and TTL `300`. The Worker deployment does not edit DNS.

```bash
curl -i -H 'Accept: text/markdown' https://zayarnaing.com/
curl -i https://zayarnaing.com/.well-known/ai-catalog.json
dig +short SVCB _index._agents.zayarnaing.com
```

Check for a Markdown response, a JSON manifest listing the server card and
the SVCB answer. Then run the [full scan](https://isitagentready.com/zayarnaing.com).
