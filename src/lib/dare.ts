// The daily villain, and links that put a friend's name on the badge. The name stays after the #, so no server ever sees it.
const villains = ['Mondays', 'The printer', 'Merge conflicts', 'One small change', 'Exams', 'The Wi-Fi', 'Traffic', 'My alarm clock', 'Reply all', 'Slow lifts', 'The group project', 'Low battery', 'Wet socks', 'Unread emails', 'Loud chewers', 'CAPTCHAs', 'Autocorrect', 'Queue jumpers', 'The last 1%', 'Cold chai', 'Buffering', 'Tangled wires', 'Password rules', 'Surprise meetings', 'Mosquitoes', 'Spoilers', 'Potholes', '“Quick question”', 'Cookie banners', 'Sunday evenings']
export const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5)
export const dayNo = () => Math.max(1, today() - 20812) // 26 December 2026 was day one
export const villain = () => villains[(dayNo() - 1) % villains.length]

const rude = /fuck|shit|bitch|cunt|slut|whore|rape|nigg|fag|retard|chut|madar|bhosd|randi|gaand|lund/i
export const clean = (s: string) => { const t = s.replace(/[^\p{L}\p{M}\p{N} .’'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 18).trim(); return rude.test(t.replace(/[ .’'-]/g, '')) ? 'Somebody' : t }
export const dare = () => {
  const p = new URLSearchParams(location.hash.slice(1)), name = clean(p.get('slap') ?? '')
  return name ? { name, beat: Math.min(9999, Math.max(0, Number.parseInt(p.get('beat') ?? '') || 0)) } : undefined
}
export const dareLink = (name: string, beat: number) => `${location.origin}/play/#${new URLSearchParams({ slap: clean(name), beat: String(beat) })}`
