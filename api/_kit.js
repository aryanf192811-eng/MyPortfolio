// Shared by the two small functions. No packages: Redis and the AI model are both plain HTTPS calls.
import { createHmac, timingSafeEqual } from 'node:crypto'

const URL_ = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL, TOKEN = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN
export const stored = !!(URL_ && TOKEN)
export const redis = async (...commands) => {
  const r = await fetch(`${URL_}/pipeline`, { method: 'POST', headers: { Authorization: `Bearer ${TOKEN}` }, body: JSON.stringify(commands.map((c) => c.map(String))), signal: AbortSignal.timeout(4000) })
  if (!r.ok) throw new Error(`redis ${r.status}`)
  return (await r.json()).map((x) => { if (x.error) throw new Error(x.error); return x.result })
}
export const sign = (text) => createHmac('sha256', `board:${TOKEN}`).update(text).digest('base64url').slice(0, 32)
export const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b))
export const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } })
export const ours = (request) => { try { return new URL(request.headers.get('origin')).host === (request.headers.get('x-forwarded-host') ?? request.headers.get('host')) } catch { return false } }
export const read = async (request, max = 1000) => { try { const t = await request.text(); const v = t.length <= max && JSON.parse(t); return v && typeof v === 'object' ? v : {} } catch { return {} } }

// So many calls a visitor in so many seconds. With Redis the count is shared; without it each server keeps its own. Addresses are only ever kept as a hash.
const seen = new Map()
export const allow = async (request, what, most, seconds) => {
  const who = `${what}:${createHmac('sha256', TOKEN ?? 'local').update(request.headers.get('x-real-ip') ?? '').digest('base64url').slice(0, 16)}`
  if (stored) { const [n] = await redis(['INCR', `rate:${who}`], ['EXPIRE', `rate:${who}`, seconds, 'NX']); return n <= most }
  const now = Date.now(), times = (seen.get(who) ?? []).filter((t) => now - t < seconds * 1000)
  if (seen.size > 5000) seen.clear()
  seen.set(who, [...times, now]); return times.length < most
}
