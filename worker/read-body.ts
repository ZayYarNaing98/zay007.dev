// Enforce the byte limit even when the request has no Content-Length.
export async function readBody(body: ReadableStream<Uint8Array>, maxBytes: number) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let bytes = 0
  let text = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) return text + decoder.decode()
    bytes += value.byteLength
    if (bytes > maxBytes) {
      await reader.cancel()
      throw new RangeError()
    }
    text += decoder.decode(value, { stream: true })
  }
}
