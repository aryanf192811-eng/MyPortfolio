// The 2026 Wrapped: chapters, keys, the play button, the soundtrack and the share card. The 3D is in three/wrapped.ts.
import { weeks } from '../data/year'
import type { Shot, world } from './three/wrapped'

const $ = <E extends HTMLElement>(q: string) => document.querySelector<E>(q)!, wrap = $('.wrap'), list = [...document.querySelectorAll<HTMLElement>('.s')], links = [...document.querySelectorAll<HTMLAnchorElement>('.reel a')]
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, plays = [...document.querySelectorAll<HTMLButtonElement>('[data-play]')], net = $('.phones')
let view: ReturnType<typeof world> | undefined, now = 0, timer = 0
document.documentElement.classList.add('anim')
for (const s of list) [...s.querySelector('.fore')!.children].forEach((k, i) => (k as HTMLElement).style.setProperty('--i', String(i)))

// Which chapter, and how far into the next one
const where = () => { const y = scrollY + innerHeight * 0.04; let i = list.findLastIndex((s) => s.offsetTop <= y); if (i < 0) i = 0; const s = list[i], over = (y - s.offsetTop - Math.max(0, s.offsetHeight - innerHeight)) / innerHeight; return Math.min(list.length - 1, i + Math.max(0, Math.min(1, over))) }
const sync = () => {
  const p = where(); now = Math.round(p); view?.go(p)
  links.forEach((a, i) => { a.classList.toggle('done', i <= now); if (i === now) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current') })
  wrap.classList.toggle('deepnow', 'deep' in list[now].dataset); wrap.classList.toggle('away', now === 0 || now === list.length - 1) // both have their own buttons
}
addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync)
const go = (i: number) => (i <= 0 ? scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' }) : list[Math.min(list.length - 1, i)].scrollIntoView({ behavior: still ? 'instant' : 'smooth' }))

const count = (el: HTMLElement) => { const n = Number(el.dataset.n), t0 = performance.now(), step = (t: number) => { const k = Math.min(1, Math.max(0, (t - t0) / 1100)); el.textContent = String(Math.round(n * (1 - (1 - k) ** 4))); if (k < 1) requestAnimationFrame(step) }; requestAnimationFrame(step) }
const sos = () => { net.classList.remove('go'); void net.offsetWidth; net.classList.add('go') }
const eye = new IntersectionObserver((all) => { for (const e of all) if (e.isIntersecting) { eye.unobserve(e.target); e.target.classList.add('in'); if (!still) e.target.querySelectorAll<HTMLElement>('[data-n]').forEach(count); if (e.target.id === 'aaraksha') setTimeout(sos, 700) } }, { rootMargin: '-28% 0px' })
list.forEach((s) => eye.observe(s)); $('[data-sos]').addEventListener('click', sos)

// Play: each chapter stays long enough to read. Any touch hands control back.
const stop = () => { clearTimeout(timer); timer = 0; plays.forEach((b) => (b.textContent = b.closest('.deck') ? 'Play' : 'Play my year')) }
const next = () => { const words = list[now].innerText.split(/\s+/).length; timer = window.setTimeout(() => { if (now >= list.length - 1) return stop(); go(now + 1); timer = window.setTimeout(next, 900) }, Math.min(11000, 2400 + words * 110)) }
const play = () => { if (timer) return stop(); plays.forEach((b) => (b.textContent = 'Pause')); if (now >= list.length - 1) { go(0); timer = window.setTimeout(next, 1500) } else if (now === 0) { go(1); timer = window.setTimeout(next, 900) } else next() }
plays.forEach((b) => b.addEventListener('click', play))
for (const e of ['wheel', 'touchmove'] as const) addEventListener(e, () => timer && stop(), { passive: true })
const move = (d: number) => { if (timer) stop(); go(now + d) }
$('[data-prev]').addEventListener('click', () => move(-1)); $('[data-next]').addEventListener('click', () => move(1)); $('[data-replay]').addEventListener('click', () => { stop(); list.forEach((s) => { s.classList.remove('in'); eye.observe(s) }); scrollTo({ top: 0, behavior: 'instant' }); setTimeout(play, 1800) })
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || (e.target as HTMLElement).closest('input, textarea, dialog, .strip, pre')) return
  const d = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]; if (!d || scrollY > list.at(-1)!.offsetTop + 40) return
  const r = list[now].getBoundingClientRect(), more = d > 0 ? r.bottom > innerHeight + 24 : r.top < -24 // a tall chapter scrolls before it turns
  if (more && !e.key.endsWith('t')) return
  e.preventDefault(); move(d)
})

// The two sides: one slider turns the skyline into mountains
const mix = $<HTMLInputElement>('#mix'); mix.addEventListener('input', () => { const k = Number(mix.value) / 100; $('.sides').style.setProperty('--k', String(k)); view?.mix(k) })

// The soundtrack: Spotify's own player, loaded only when somebody presses a song. It stays while you scroll.
const player = $('.player'); let frame: HTMLIFrameElement | undefined
document.querySelectorAll<HTMLAnchorElement>('[data-song]').forEach((a) => a.addEventListener('click', (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return
  e.preventDefault(); if (!frame) { frame = document.createElement('iframe'); frame.allow = 'autoplay; encrypted-media'; player.append(frame) }
  frame.title = `Spotify player: ${a.textContent}`; frame.src = `https://open.spotify.com/embed/track/${a.dataset.song}?theme=0`; player.hidden = false; wrap.classList.add('playing'); document.querySelectorAll('.songs .on').forEach((o) => o.classList.remove('on')); a.classList.add('on')
}))
player.querySelector('button')!.addEventListener('click', () => { frame?.remove(); frame = undefined; player.hidden = true; wrap.classList.remove('playing'); document.querySelectorAll('.songs .on').forEach((o) => o.classList.remove('on')) })

// The share card, drawn from the same numbers
const card = $<HTMLCanvasElement>('#card'), c = card.getContext('2d')!, top = Math.sqrt(Math.max(...weeks))
const draw = () => {
  const G = 'Gabarito, Arial, sans-serif', text = (t: string, x: number, y: number, px: number, colour: string, font = `800 ${px}px ${G}`) => { c.font = font; c.fillStyle = colour; c.fillText(t, x, y) }
  c.fillStyle = '#ff9440'; c.fillRect(0, 0, 1080, 1350); c.fillStyle = '#ffd15c'; c.beginPath(); c.arc(540, 500, 400, 0, 7); c.fill()
  c.textAlign = 'center'; c.letterSpacing = '-26px'; text('2026', 527, 640, 470, '#fff6ea'); c.letterSpacing = '0px'; c.textAlign = 'left'
  const y = 905; c.fillStyle = '#12403d'; c.fillRect(0, y, 1080, 445); weeks.forEach((w, i) => { const h = 8 + (Math.sqrt(w) / top) * 330, x = i * 20.9 - 2; c.fillStyle = '#12403d'; c.fillRect(x, y - h, 17, h + 2); c.fillStyle = '#ffd15c'; for (let k = 14; k < h - 10; k += 17) if ((i * 7 + k) % 5 > 1) c.fillRect(x + 5, y - k, 7, 8) })
  text('A year of building.', 64, 1010, 92, '#fff6ea'); const row: [string, string][] = [['Top 50', 'zone-wise, Odoo Hackathon 2026'], ['Selected', 'Smart India Hackathon 2026, Phase 1'], ['8 projects', 'one obsession: building']]
  row.forEach(([a, b], i) => { text(a, 64, 1092 + i * 58, 42, '#ffd15c'); text(b, 300, 1092 + i * 58, 35, '#fff6ea', '500 35px Figtree, Arial, sans-serif') }); text('Ganpati Kumar', 64, 1300, 40, '#fff6ea'); c.textAlign = 'right'; text('ganpatikumar.me/2026-wrapped', 1016, 1300, 36, '#a5dccb'); c.textAlign = 'left'
}
document.fonts.ready.then(draw)
$('[data-share]').addEventListener('click', () => card.toBlob(async (b) => {
  if (!b) return
  const url = `${location.origin}/2026-wrapped/`, files = [new File([b], 'ganpati-kumar-2026.png', { type: b.type })], said = $('.said')
  if (navigator.canShare?.({ files }) && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ files, text: `Ganpati Kumar’s 2026, wrapped: ${url}` }) } catch {} return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = files[0].name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  try { await navigator.clipboard.writeText(url); said.textContent = 'Card saved, link copied.' } catch { said.textContent = 'Card saved to your downloads.' }
}))

// The 3D wakes on the first sign of a person, or after a quiet moment
let woke = false
const wake = () => { if (woke) return; woke = true; import('./three/wrapped').then((m) => { view = m.world($<HTMLCanvasElement>('#world'), list.map((s) => JSON.parse(s.dataset.shot!) as Shot), still); view.go(where()); view.start(); wrap.classList.add('live') }).catch(() => {}) }
for (const e of ['pointermove', 'pointerdown', 'touchstart', 'scroll', 'keydown']) addEventListener(e, wake, { once: true, passive: true })
if (scrollY > 40) wake(); addEventListener('load', () => setTimeout(wake, 6000))
sync()
