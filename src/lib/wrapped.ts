// The 2026 Wrapped: chapters, pinned scenes, keys, the scroll tutorial, the music and the share card. The 3D is in three/wrapped.ts.
import { weeks } from '../data/year'
import { songs, store } from '../data/songs'
import * as tune from './tune'
import type { Shot, world } from './three/wrapped'

const $ = <E extends HTMLElement>(q: string) => document.querySelector<E>(q)!, wrap = $('.wrap'), list = [...document.querySelectorAll<HTMLElement>('.s')], links = [...document.querySelectorAll<HTMLAnchorElement>('.reel a')]
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, net = $('.phones')
let view: ReturnType<typeof world> | undefined, now = 0
document.documentElement.classList.add('anim')
for (const s of list) [...s.querySelector('.fore')!.children].forEach((k, i) => (k as HTMLElement).style.setProperty('--i', String(i)))

// Three chapters hold still while you scroll through their steps. Without motion they stay ordinary pages.
type Pin = { el: HTMLElement; names: string[]; step: number; show?: (u: number) => void }
const pins: Pin[] = still ? [] : list.filter((s) => s.dataset.steps).map((el) => {
  const names = el.dataset.steps!.split('|'), gap = Number(el.dataset.gap); el.classList.add('pin'); el.style.setProperty('--h', `${(names.length - 1) * gap}svh`)
  names.forEach((_, i) => { if (!i) return; const m = document.createElement('i'); m.className = 'mark'; m.style.top = `${i * gap}svh`; el.append(m) })
  return { el, names, step: -1 }
})
const cards = [...document.querySelectorAll<HTMLElement>('.projects li')], faces = [...document.querySelectorAll<HTMLElement>('.face')], acts = [...document.querySelectorAll<HTMLElement>('.act')]
const near = (all: HTMLElement[], u: number) => all.forEach((e, i) => e.classList.toggle('on', i === Math.round(u)))
for (const p of pins) p.show = p.el.id === 'evolution' ? (u) => { p.el.style.setProperty('--u', u.toFixed(4)); near(faces, u) }
  : p.el.id === 'projects' ? (u) => { cards.forEach((c, i) => { const d = i - u, far = Math.abs(d); c.style.setProperty('--d', d.toFixed(4)); c.style.zIndex = String(20 - Math.round(far * 2)); c.style.visibility = far > 2.4 ? 'hidden' : '' }); near(cards, u); p.el.style.setProperty('--bg', cards[Math.round(u)].dataset.tone!) }
  : (u) => { view?.act(u); near(acts, u); p.el.style.setProperty('--bg', ['#2444cf', '#1d2fa6', '#101c66'][Math.round(u)]) }
const inside = (p: Pin) => { const run = p.el.offsetHeight - innerHeight; return Math.max(0, Math.min(1, (scrollY - p.el.offsetTop) / Math.max(1, run))) * (p.names.length - 1) }

// Which chapter, and how far into the next one
const where = () => { const y = scrollY + innerHeight * 0.04; let i = list.findLastIndex((s) => s.offsetTop <= y); if (i < 0) i = 0; const s = list[i], over = (y - s.offsetTop - Math.max(0, s.offsetHeight - innerHeight)) / innerHeight; return Math.min(list.length - 1, i + Math.max(0, Math.min(1, over))) }
const sync = () => {
  const p = where(), was = now; now = Math.round(p); view?.go(p)
  for (const q of pins) { const u = inside(q); if (Math.abs(u - q.step) > 1e-4) { q.step = u; q.show!(u) } }
  links.forEach((a, i) => { a.classList.toggle('done', i <= now); if (i === now) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current') })
  wrap.classList.toggle('deepnow', 'deep' in list[now].dataset); wrap.classList.toggle('first', now === 0); wrap.classList.toggle('over', scrollY > list.at(-1)!.offsetTop + list.at(-1)!.offsetHeight - innerHeight * 0.6)
  if (was !== now) { suit(); if (!tune.on) pill.classList.toggle('open', now === 0) }
  coach()
}
const how: ScrollBehavior = still ? 'instant' : 'smooth'
const stops = () => [...new Set([...list.map((s) => s.offsetTop), ...pins.flatMap((p) => p.names.map((_, i) => p.el.offsetTop + (i * (p.el.offsetHeight - innerHeight)) / (p.names.length - 1)))].map((y, i) => (i ? Math.round(y) : 0)))].sort((a, b) => a - b)
let bound = -1 // where the last key press is still scrolling to, so quick presses add up even while the page is busy
const move = (d: number) => { const all = stops(), at = bound >= 0 ? bound : scrollY, y = d > 0 ? all.find((t) => t > at + 8) : all.findLast((t) => t < at - 8); if (y !== undefined) { bound = y; scrollTo({ top: y, behavior: how }) } }

// The scroll tutorial: six quiet seconds on a page, and the next one peeks up from below to show the way.
const peek = $<HTMLButtonElement>('.peek'); let idle = 0, taught = 0, up = false
const coach = () => {
  clearTimeout(idle); if (up) { up = false; peek.classList.remove('up'); taught++ }
  idle = window.setTimeout(() => {
    if (document.hidden || now >= list.length - 1 || document.querySelector('dialog[open]')) return
    const s = list[now], pin = pins.find((p) => p.el === s), step = pin && inside(pin) < pin.names.length - 1.05 ? pin.names[Math.round(inside(pin)) + 1] : undefined
    const to = list[now + 1], bg = step ? '#fff6ea' : to.id === 'evolution' ? '#a5dccb' : getComputedStyle(to).getPropertyValue('--bg'); peek.style.setProperty('--next', bg); peek.classList.toggle('pale', !step && 'deep' in to.dataset); peek.classList.toggle('small', taught > 1)
    peek.querySelector('b')!.textContent = step ?? links[now + 1].getAttribute('aria-label')!; peek.classList.add('up'); up = true
  }, 6000)
}
peek.addEventListener('click', () => move(1))
addEventListener('scroll', () => { if (Math.abs(scrollY - bound) < 3) bound = -1; sync() }, { passive: true }); for (const e of ['wheel', 'touchmove', 'pointerdown'] as const) addEventListener(e, () => { bound = -1 }, { passive: true })
addEventListener('resize', sync)

const count = (el: HTMLElement) => { const n = Number(el.dataset.n), t0 = performance.now(), step = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / 1100)); el.textContent = String(Math.round(n * (1 - (1 - k) ** 4))); if (k < 1) requestAnimationFrame(step) }; requestAnimationFrame(step) }
const sos = () => { net.classList.remove('go'); void net.offsetWidth; net.classList.add('go') }
const eye = new IntersectionObserver((all) => { for (const e of all) if (e.isIntersecting) { eye.unobserve(e.target); e.target.classList.add('in'); if (!still) e.target.querySelectorAll<HTMLElement>('[data-n]').forEach(count); if (e.target.id === 'aaraksha') setTimeout(sos, 700) } }, { rootMargin: '-28% 0px' })
list.forEach((s) => eye.observe(s)); $('[data-sos]').addEventListener('click', sos)

$('[data-play]').addEventListener('click', () => { void begin(); move(1) }); $('[data-replay]').addEventListener('click', () => { list.forEach((s) => { s.classList.remove('in'); eye.observe(s) }); scrollTo({ top: 0, behavior: 'instant' }) })
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || (e.target as HTMLElement).closest('input, textarea, dialog, pre')) return
  const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!d || scrollY > list.at(-1)!.offsetTop + 40) return
  const s = list[now], r = s.getBoundingClientRect(), more = !s.classList.contains('pin') && (d > 0 ? r.bottom > innerHeight + 24 : r.top < -24) // a tall chapter scrolls before it turns
  if (more && !e.key.endsWith('t')) return
  e.preventDefault(); move(d)
})
// Somebody using Tab lands on a project: turn the ring to it
$('.projects').addEventListener('focusin', (e) => { const p = pins.find((q) => q.el.id === 'projects'), i = cards.findIndex((c) => c.contains(e.target as Node)); if (p && i >= 0 && Math.round(inside(p)) !== i) scrollTo({ top: p.el.offsetTop + (i * (p.el.offsetHeight - innerHeight)) / (p.names.length - 1), behavior: 'instant' }) })

// The two sides: one slider turns the skyline into mountains
const mix = $<HTMLInputElement>('#mix'); mix.addEventListener('input', () => { const k = Number(mix.value) / 100; $('.sides').style.setProperty('--k', String(k)); view?.mix(k) })

// The music: each chapter has its song. It starts with the first tap or key, because browsers allow no sound before that.
const pill = $('.tune'), knob = pill.querySelector('button')!, bars = [...pill.querySelectorAll<HTMLElement>('.eq i')], keep = { get: () => { try { return localStorage.getItem('wrapped-sound') } catch { return null } }, set: (v: string) => { try { localStorage.setItem('wrapped-sound', v) } catch {} } }
let picked = false, later = 0, quiet = keep.get() === '0'
const wants = () => Number(list[now].dataset.tune)
const suit = () => { clearTimeout(later); if (tune.on && !picked && tune.song !== wants()) later = window.setTimeout(() => { if (tune.on && tune.song !== wants()) void tune.play(wants()) }, 900) }
const begin = async () => { if (await tune.start(tune.song < 0 ? wants() : tune.song)) { quiet = false; keep.set('1'); for (const e of ['pointerup', 'keydown'] as const) removeEventListener(e, first) } }
const first = (e: Event) => { if (!quiet && !(e.target as Element).closest?.('.tune, [data-song], [data-play]') && (e as KeyboardEvent).key !== 'Escape') void begin() }
for (const e of ['pointerup', 'keydown'] as const) addEventListener(e, first)
const awake = () => { if (!quiet) void begin() } // some browsers allow it at once, for example after a click on this site
if ((document as Document & { prerendering?: boolean }).prerendering) document.addEventListener('prerenderingchange', awake, { once: true }); else awake()
knob.addEventListener('click', () => { if (tune.on) { quiet = true; keep.set('0'); tune.stop() } else void begin() })
document.querySelectorAll<HTMLAnchorElement>('[data-song]').forEach((a) => a.addEventListener('click', (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return
  e.preventDefault(); const i = Number(a.dataset.song); if (tune.on && picked && tune.song === i) { picked = false; return knob.click() }
  picked = true; void tune.play(i); void begin()
}))
let shown = 0, raf = 0; const out = Array(8).fill(0) as number[]
const dance = () => { tune.bands(out); if (view) out.forEach((v, i) => { view!.beat[i] = v }); bars.forEach((b, i) => { b.style.transform = `scaleY(${(0.15 + out[i * 2] * 0.85).toFixed(2)})` }); wrap.style.setProperty('--beat', out[1].toFixed(2)); raf = tune.on ? requestAnimationFrame(dance) : 0 }
tune.listen(() => {
  const s = songs[tune.song]; wrap.classList.toggle('playing', tune.on); knob.setAttribute('aria-pressed', String(tune.on)); pill.querySelector('b')!.textContent = tune.on && s ? s[0] : 'Sound off'; const by = pill.querySelector('a')!; by.textContent = tune.on && s ? s[1] : ''; by.hidden = !by.textContent; if (s) by.href = store(s)
  document.querySelectorAll<HTMLElement>('[data-song]').forEach((a) => a.classList.toggle('on', tune.on && Number(a.dataset.song) === tune.song))
  pill.classList.add('open'); clearTimeout(shown); shown = window.setTimeout(() => pill.classList.remove('open'), 5000); if (!raf && !still) dance()
})

// The share card, drawn from the same numbers
const card = $<HTMLCanvasElement>('#card'), c = card.getContext('2d')!, top = Math.sqrt(Math.max(...weeks))
const draw = () => {
  const G = 'Gabarito, Arial, sans-serif', text = (t: string, x: number, y: number, px: number, colour: string, font = `800 ${px}px ${G}`) => { c.font = font; c.fillStyle = colour; c.fillText(t, x, y) }
  c.fillStyle = '#ff9440'; c.fillRect(0, 0, 1080, 1350); c.fillStyle = '#ffd15c'; c.beginPath(); c.arc(540, 500, 400, 0, 7); c.fill()
  c.textAlign = 'center'; c.letterSpacing = '-26px'; text('2026', 527, 640, 470, '#fff6ea'); c.letterSpacing = '0px'; c.textAlign = 'left'
  const y = 905; c.fillStyle = '#12403d'; c.fillRect(0, y, 1080, 445); weeks.forEach((w, i) => { const h = 8 + (Math.sqrt(w) / top) * 330, x = i * 20.9 - 2; c.fillStyle = '#12403d'; c.fillRect(x, y - h, 17, h + 2); c.fillStyle = '#ffd15c'; for (let k = 14; k < h - 10; k += 17) if ((i * 7 + k) % 5 > 1) c.fillRect(x + 5, y - k, 7, 8) })
  text('A year of building.', 64, 1010, 92, '#fff6ea'); const row: [string, string][] = [['Top 50', 'zone-wise, Odoo Hackathon 2026'], ['Selected', 'Smart India Hackathon 2026, Phase 1'], ['8 projects', 'one obsession: building']]
  row.forEach(([a, b], i) => { text(a, 64, 1092 + i * 58, 42, '#ffd15c'); text(b, 300, 1092 + i * 58, 35, '#fff6ea', '500 35px Figtree, Arial, sans-serif') }); text('Ganpati Kumar', 64, 1300, 40, '#fff6ea'); if (face.complete && face.naturalWidth) { c.save(); c.beginPath(); c.arc(946, 1000, 86, 0, 7); c.fillStyle = '#ffd15c'; c.fill(); c.beginPath(); c.arc(946, 1000, 78, 0, 7); c.clip(); c.drawImage(face, 868, 922, 156, 156); c.restore() }
  c.textAlign = 'right'; text('ganpatikumar.me/2026-wrapped', 1016, 1300, 36, '#a5dccb'); c.textAlign = 'left'
}
const face = new Image(); face.onload = () => draw(); document.fonts.ready.then(() => { draw(); face.src = document.querySelector<HTMLImageElement>('.halo img')!.src })
$('[data-share]').addEventListener('click', () => card.toBlob(async (b) => {
  if (!b) return
  const url = `${location.origin}/2026-wrapped/`, files = [new File([b], 'ganpati-kumar-2026.png', { type: b.type })], said = $('.said')
  if (navigator.canShare?.({ files }) && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ files, text: `Ganpati Kumar’s 2026, wrapped: ${url}` }) } catch {} return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = files[0].name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  try { await navigator.clipboard.writeText(url); said.textContent = 'Card saved, link copied.' } catch { said.textContent = 'Card saved to your downloads.' }
}))

// The 3D wakes on the first sign of a person, or after a quiet moment
let woke = false
const wake = () => { if (woke) return; woke = true; Promise.all([import('./three/wrapped'), document.fonts.load('800 210px Gabarito', '461 Top')]).then(([m]) => { view = m.world($<HTMLCanvasElement>('#world'), list.map((s) => JSON.parse(s.dataset.shot!) as Shot), still); view.go(where()); view.start(); pins.forEach((p) => p.show!(p.step)); wrap.classList.add('live') }).catch(() => {}) }
for (const e of ['pointermove', 'pointerdown', 'touchstart', 'scroll', 'keydown']) addEventListener(e, wake, { once: true, passive: true })
if (scrollY > 40) wake(); addEventListener('load', () => setTimeout(wake, 6000))
sync()
if (pins.length && location.hash) { const to = document.getElementById(location.hash.slice(1)); if (to) requestAnimationFrame(() => to.scrollIntoView({ behavior: 'instant' })) } // the pinned scenes made the page taller
