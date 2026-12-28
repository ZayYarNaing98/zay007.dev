import { data, plainBio } from './data'

const resume = new URL(data.cv, data.url).href

const string = { type: 'string' }
const strings = { type: 'array', items: string }
const object = (properties: Record<string, object>) => ({
  type: 'object', properties, required: Object.keys(properties),
})
const list = (properties: Record<string, object>) => ({ type: 'array', items: object(properties) })

// The HTTP API, MCP and WebMCP share one read-only list of public resources.
export const portfolio = [
  {
    path: '/api/profile',
    name: 'get_profile',
    title: 'Professional profile',
    description: 'Read the public bio, current role, location and contact links.',
    schema: object({
      name: string, title: string, url: string, bio: string,
      quickFacts: list({ label: string, value: string }),
      links: list({ label: string, href: string }),
    }),
    value: {
      name: data.name,
      title: data.title,
      url: data.url,
      bio: plainBio(),
      quickFacts: data.quickFacts,
      links: data.links.map(({ label, href }) => ({ label, href: new URL(href, data.url).href })),
    },
  },
  {
    path: '/api/projects',
    name: 'list_projects',
    title: 'Projects',
    description: 'List public projects with descriptions and links to try them.',
    schema: object({ projects: list({ name: string, href: string, description: string }) }),
    value: { projects: data.projects },
  },
  {
    path: '/api/experience',
    name: 'get_work_experience',
    title: 'Work experience',
    description: 'Read previous and current roles, dates and engineering responsibilities.',
    schema: object({
      experience: list({ role: string, company: string, period: string, location: string, highlights: strings }),
    }),
    value: { experience: data.experience },
  },
  {
    path: '/api/skills',
    name: 'get_technical_skills',
    title: 'Technical skills',
    description: 'List languages, frameworks, infrastructure and DevOps skills by category.',
    schema: object({ skills: list({ group: string, items: strings }) }),
    value: { skills: data.skills },
  },
  {
    path: '/api/resume',
    name: 'get_resume_link',
    title: 'CV link',
    description: 'Get the public PDF link to the CV without downloading the file.',
    schema: object({ url: string }),
    value: { url: resume },
  },
]

export const inputSchema = { type: 'object', properties: {}, additionalProperties: false } as const
