import { inputSchema, portfolio } from './portfolio'

// WebMCP is still rolling out. Chrome's earlier modelContext API takes a flat
// descriptor, while ToolManager groups the metadata and requires an output schema.
interface Registry {
  registerTool(tool: object, options: { signal: AbortSignal }): void | Promise<void>
}

export function registerPortfolioTools() {
  const manager = (window as Window & { toolManager?: Registry }).toolManager
  const legacy = (document as Document & { modelContext?: Registry }).modelContext
    ?? (navigator as Navigator & { modelContext?: Registry }).modelContext
  if (!manager?.registerTool && !legacy?.registerTool) return

  const controller = new AbortController()
  const options = { signal: controller.signal }
  for (const { name, title, description, schema, value } of portfolio) {
    const register = async () => {
      if (manager?.registerTool) {
        await manager.registerTool({
          name,
          naturalLanguageProperties: {
            title, description, inputSchema, outputSchema: schema,
            annotations: { effectHint: 'none' },
          },
          execute: async () => structuredClone(value),
        }, options)
      } else {
        await legacy!.registerTool({
          name, title, description, inputSchema,
          annotations: { readOnlyHint: true },
          execute: async () => ({ content: [{ type: 'text', text: JSON.stringify(value) }] }),
        }, options)
      }
    }
    register().catch(error => console.warn('WebMCP could not register', name, error))
  }
  return () => controller.abort()
}
