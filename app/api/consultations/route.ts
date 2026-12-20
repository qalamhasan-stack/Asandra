import { validate } from '../../request/consultation'

const headers = { 'Cache-Control': 'no-store' }

function destination() {
  try {
    const url = new URL(process.env.CONSULTATION_WEBHOOK_URL ?? '')
    if (url.protocol === 'https:' && !url.username && !url.password) return url
  } catch {
    // Invalid configuration uses the same call options as an absent webhook.
  }
}

export function GET() {
  return Response.json({ available: !!destination() }, { headers })
}

export async function POST(request: Request) {
  const fail = (status: number) => Response.json({ sent: false }, { status, headers })
  if (request.headers.get('sec-fetch-site') === 'cross-site') return fail(403)
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return fail(415)
  }
  const reader = request.body?.getReader()
  if (!reader) return fail(400)
  let input: unknown
  try {
    const bytes = new Uint8Array(8 * 1024)
    let size = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (size + value.length > bytes.length) {
        await reader.cancel()
        return fail(413)
      }
      bytes.set(value, size)
      size += value.length
    }
    input = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, size)))
  } catch {
    return fail(400)
  }

  const { data, errors } = validate(input)
  if (Object.keys(errors).length) return Response.json({ sent: false, errors }, { status: 422, headers })
  const url = destination()
  if (!url) return fail(503)

  try {
    const token = process.env.CONSULTATION_WEBHOOK_TOKEN
    const result = await fetch(url, {
      method: 'POST',
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    })
    if (!result.ok) return fail(502)
    return Response.json({ sent: true }, { headers })
  } catch {
    return fail(502)
  }
}
