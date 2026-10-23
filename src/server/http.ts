export const crawlerUserAgent =
  'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export async function readLimitedBody(
  response: Response,
  maxBytes: number,
  tooLarge: () => Error,
): Promise<Uint8Array> {
  if (!response.body) return new Uint8Array()

  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const next = await reader.read()
      if (next.done) break
      size += next.value.byteLength
      if (size > maxBytes) {
        await reader.cancel('Response body is too large')
        throw tooLarge()
      }
      chunks.push(next.value)
    }
  } finally {
    reader.releaseLock()
  }

  const result = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    result.set(chunk, offset)
    offset += chunk.byteLength
  }
  return result
}
