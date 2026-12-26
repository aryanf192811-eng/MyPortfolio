// "Slap me": a close-up of the character, a glove, and somewhere to put a bad day.
import { ball, box, drum, group, ring, slab, solid, tube, spin, paint, C, T, Spring } from './kit'
import { head, hood } from './person'
import { memory, note, thwack } from './fx'
import type { Ctx, Game } from './games'

const FRONT = new T.Vector3(0, 0, 1), RED = '#ee7a66', S = 1.8, TOP = 1.2, WAIT = 3
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.25 : 1
const lines = ['Ow.', 'Hey!', 'Not the glasses.', 'Swiping hurts more, by the way.', 'Is this about the pull request?', 'That one returned a 500.', 'Other cheek. Load balancing.', 'I bruise in hex codes.', 'Have you tried tea?', 'I can’t feel my semicolons.', 'This is going in the logs.', 'Retrying with backoff.', 'My left cheek has timed out.', 'I see three of you. All angry.', 'HR is a table in my database.', 'Fine. Ship it on a Friday.']
const quips: [number, string][] = [[0, 'That was a pat.'], [10, 'A firm code review.'], [25, 'Cheaper than a stress ball.'], [50, 'I’ll be coding with my ears tomorrow.'], [100, 'Whoever annoyed you owes me an apology.']]
const blame = ['Mondays', 'The printer', 'Merge conflicts', 'One small change', 'Exams', 'The Wi-Fi', 'Traffic', 'My boss']

const glove = () => group({}, box(0.62, 0.62, 0.26, C.white, {}, 0.12), ...[-0.22, -0.075, 0.075, 0.22].map((x, i) => tube([[x, 0.2, 0], [x * 1.25, [0.68, 0.8, 0.8, 0.66][i], 0.02]], 0.088, C.white)), tube([[-0.24, -0.1, 0.04], [-0.5, 0.14, 0.08]], 0.095, C.white), drum(0.3, 0.27, 0.22, C.orange, { at: [0, -0.4, 0] }))
const fish = () => group({}, ball(0.34, C.mint, { at: [0, 0.35, 0], size: [0.85, 1.7, 0.5] }), slab([[0, -0.1], [0.32, -0.5], [0, -0.38], [-0.32, -0.5]], 0.1, C.orange), slab([[0.2, 0.55], [0.5, 0.25], [0.22, 0.12]], 0.07, C.orange), ball(0.07, C.white, { at: [-0.1, 0.68, 0.14] }), ball(0.035, C.ink, { at: [-0.1, 0.68, 0.2], ink: false }))
const keyboard = () => group({}, box(0.66, 1.5, 0.12, C.black, { at: [0, 0.3, 0] }, 0.06), ...Array.from({ length: 21 }, (_, i) => box(0.15, 0.15, 0.08, i === 8 ? C.orange : C.white, { at: [(i % 3 - 1) * 0.19, -0.28 + Math.floor(i / 3) * 0.19, 0.08], ink: false }, 0.03)))
const tools: { from: number; make: () => T.Group; spray: string[]; say: string }[] = [
  { from: 0, make: glove, spray: [C.orange, C.glow, C.white], say: '' },
  { from: 15, make: fish, spray: [C.mint, C.white, '#7fc4d6'], say: 'Is that a fish?' },
  { from: 35, make: keyboard, spray: [C.white, C.black, C.orange], say: 'Not the mechanical one!' },
]

// Counts the days in a row that somebody came back to do this.
const today = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5)
const diary = (slaps: number) => {
  const total = (Number(memory.get('slaps')) || 0) + slaps, [day, run] = (memory.get('slap-days') ?? '0 0').split(' ').map(Number), now = today(), days = day === now ? run : day === now - 1 ? run + 1 : 1
  if (slaps) { memory.set('slaps', String(total)); memory.set('slap-days', `${now} ${days}`) }
  return `${total > slaps ? ` ${total} slaps in all.` : ''}${slaps && days > 1 ? ` Day ${days} in a row.` : ''}`
}

export const slap = ({ fx, score, end, on }: Ctx): Game => {
  // Him, behind a desk, wearing a badge with your problem on it
  const face = head(), skull = group({ at: [0, 1.4, -0.12] }, face.group); face.group.position.y = 0.22
  const mouth = group({ at: [0, -0.23, 0.4] }, ball(0.09, C.ink, { size: [0.9, 1.1, 0.4], ink: false }), ball(0.05, RED, { at: [0, -0.045, 0.025], size: [1, 0.6, 0.4], ink: false })); mouth.visible = false
  const print = (s: number) => group({ at: [s * 0.27, -0.13, 0.315], turn: [0.12, s * 0.72, 0] }, ball(0.1, RED, { size: [1, 0.95, 0.35], ink: false }), ...[-1.5, -0.5, 0.5, 1.5].map((i) => ball(0.032, RED, { at: [i * 0.05, 0.12 - Math.abs(i) * 0.012, -0.004], size: [0.75, 1.9, 0.6], ink: false })))
  const cheeks = [print(-1), print(1)]; face.group.add(mouth, ...cheeks)
  const pad = document.createElement('canvas'), pen = pad.getContext('2d')!; pad.width = 512; pad.height = 300
  const tex = new T.CanvasTexture(pad), badge = group({ at: [0, 0.56, 0.43], turn: [-0.12, 0, 0.05] }, box(0.68, 0.4, 0.02, C.white, {}, 0.01), new T.Mesh(new T.PlaneGeometry(0.66, 0.387), paint('#fff', { pic: tex, glow: 1 }))); badge.children[1].position.z = 0.014
  const write = (name: string) => {
    pen.fillStyle = '#fff'; pen.fillRect(0, 0, 512, 300); pen.fillStyle = C.orange; pen.fillRect(0, 0, 512, 104); pen.textAlign = 'center'; pen.fillStyle = C.ink
    pen.font = '700 50px Figtree, sans-serif'; pen.fillText('Hello, my name is', 256, 70)
    let px = 92; do pen.font = `800 ${px}px Gabarito, Figtree, sans-serif`; while (pen.measureText(name).width > 470 && (px -= 4) > 24)
    pen.fillText(name, 256, 202 + px / 3); tex.needsUpdate = true
  }
  const body = spin([[0, 0], [0.5, 0.02], [0.58, 0.3], [0.56, 0.72], [0.42, 1.0], [0.17, 1.13], [0, 1.14]], C.hoodie, { size: [1, 1, 0.74] })
  const arms = [-1, 1].map((s) => tube([[s * 0.48, 0.9, 0], [s * 0.86, 0.5, 0.15], [s * 0.72, 0.13, 0.55]], 0.15, C.hoodie))
  const him = group({ at: [0.14, -1.72, 0], size: [S, S, S] }, body, hood({ at: [0, 1.1, 0] }), drum(0.15, 0.17, 0.3, C.skin, { at: [0, 1.17, -0.06] }), skull, ...arms, badge)
  const hands = [-1, 1].map((s) => ball(0.23, C.skin, { at: [0.14 + s * 1.2, -1.45, 1.15], size: [1, 0.7, 1.1] }))
  const desk = box(4.9, 0.24, 1.9, C.orange, { at: [0.14, -1.78, 0.75] }, 0.08)
  // The cushion he hides behind, stars for the dizzy part, and a pane of glass to aim on
  const cushion = group({ at: [0.14, -4, 1.7] }, box(2.3, 2.1, 0.5, C.mint, {}, 0.25), ...[-1, 1].flatMap((s) => [ball(0.21, C.skin, { at: [s * 1.12, -0.2, 0.12] }), tube([[s * 0.5, -0.7, 0.26], [s * 0.2, 0, 0.29], [s * 0.5, 0.7, 0.26]], 0.012, C.ink, { ink: false })]))
  const stars = group({ at: [0.14, TOP + 1.25, -0.1], turn: [0.25, 0, 0] }, ...Array.from({ length: 5 }, (_, i) => { const a = i * Math.PI * 0.4; return slab(Array.from({ length: 10 }, (_, j) => [Math.sin(j * Math.PI / 5) * (j % 2 ? 0.08 : 0.18), Math.cos(j * Math.PI / 5) * (j % 2 ? 0.08 : 0.18)] as [number, number]), 0.05, C.glow, { at: [Math.cos(a) * 1.25, 0, Math.sin(a) * 1.25] }) })); stars.scale.setScalar(0.001)
  const glass = group({ at: [0, 0, 1.4] }), arm = group({ at: [2.4, 0.6, 1.5] }), root = group({}, him, ...hands, desk, cushion, stars, glass, arm)
  let tool = 0; arm.add(tools[0].make())

  const yaw = new Spring(0, 0, 120, 7), roll = new Spring(0, 0, 130, 7), puff = new Spring(1, 1, 320, 10), specs = new Spring(0, 0, 160, 6), shield = new Spring(-4, -4, 260, 20), flap = new Spring(0.05, 0.05, 90, 4)
  let n = 0, t = 0, side = 1, swing = 1, hurt = 0, heat = 0, tilt = 0, idle = 0, next = 9, hide = 0, up = 0, rest = 0, was: T.Vector3 | null = null, over = false, hinted = false
  const marks = [0, 0]

  const field = document.createElement('input'), help = document.createElement('datalist')
  field.type = 'text'; field.maxLength = 18; field.placeholder = 'Who annoyed you?'; field.setAttribute('aria-label', 'Who or what annoyed you? It goes on the badge.'); field.setAttribute('list', 'blame'); field.autocomplete = 'off'
  help.id = 'blame'; help.append(...blame.map((value) => Object.assign(document.createElement('option'), { value })))
  const first = blame[Math.floor(Math.random() * 7)]; write(first)
  field.addEventListener('input', () => write(field.value.trim() || first)); field.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.stopPropagation(); field.blur() } })

  const finish = (why: string) => { if (over) return; over = true; end(`${quips.filter(([min]) => n >= min).at(-1)![1]}${why}${diary(n)}`) }
  const hit = (s: number, power: number) => {
    if (over || rest > 0) return
    rest = 0.07; side = s; swing = 0
    if (hide > 0 && up > 0.22) { // he saw it coming
      puff.hit(-3); shield.hit(-7); thwack(0.3); fx.burst(new T.Vector3(0.14, TOP, 2), 30, [C.white, C.mint], 1.3); return finish(' Then you hit the cushion.')
    }
    n++; idle = 0; hinted = false; heat = Math.min(1, heat + 0.07); hurt = 0.28; marks[s > 0 ? 1 : 0] = 1; tilt = -s * Math.min(0.42, 0.08 + n * 0.014)
    yaw.hit(-s * 13 * power * calm); roll.hit(s * 4.5 * power * calm); puff.hit(-4 * power * calm); specs.hit(-s * 7 * calm); flap.hit(2.5 * calm)
    thwack(power); note(n % 15, 0.12); if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(18)
    fx.burst(new T.Vector3(0.14 + s * 0.8, TOP - 0.1, 1.2), Math.min(26, 8 + Math.floor(n / 4)), tools[tool].spray, 1 + Math.min(0.5, n * 0.01))
    if (tools[tool + 1]?.from === n) { arm.clear(); arm.add(tools[++tool].make()); fx.burst(new T.Vector3(0.14, TOP + 0.6, 1.4), 44, undefined, 1.6); return score(n, `${n}  ${tools[tool].say}`) }
    score(n, `${n}  ${lines[Math.floor((n - 1) / 4) % lines.length]}`)
  }

  return {
    root, solo: true, tools: [field, help],
    stop: () => finish(''),
    tick(dt) {
      t += dt; rest -= dt; hurt -= dt; heat = Math.max(0, heat - dt * 0.07); swing = Math.min(1, swing + dt / 0.26)
      const p = on(glass, FRONT)
      // A fast swipe across the face counts too, and hits harder
      if (p && was && !over && rest <= 0) { const v = (p.x - was.x) / dt, mid = 0.14; if (Math.abs(v) > 11 && (p.x - mid) * (was.x - mid) <= 0 && Math.abs(p.y - TOP) < 1.2) { hit(Math.sign(-v), Math.min(1.6, Math.abs(v) / 14)); rest = 0.12 } }
      if (p) { was = was ?? new T.Vector3(); was.copy(p) }

      // Hiding: he warns you, then the cushion comes up
      if (hide > 0) { up += dt; hide -= dt; if (hide <= 0) { shield.to = -4; up = 0; next = 2.4 + Math.random() * 3.2; idle = 0; score(n, `${n}  Is it over?`) } }
      else if (n >= 8 && (next -= dt) < 0) { hide = 1.15 + Math.random() * 0.7; up = 0; shield.to = TOP - 0.05; score(n, `${n}  Wait, wait, wait!`) }
      else if (n && document.activeElement !== field && (idle += dt) > WAIT) finish(' No slap for three seconds. You seem calmer.')
      if (idle > WAIT - 1.3 && !hinted && hide <= 0) { hinted = true; score(n, `${n}  Are we done?`) }

      face.look(t, dt, { x: p && hide <= 0 ? Math.max(-1, Math.min(1, p.x / 2.5)) : 0, y: 0 }, [0, 0.04])
      skull.rotation.y = Math.max(-1.25, Math.min(1.25, yaw.step(dt))); skull.rotation.z = Math.max(-0.6, Math.min(0.6, roll.step(dt)))
      const q = Math.max(0.75, Math.min(1.2, puff.step(dt))); skull.scale.set(q, 2 - q, 1)
      const { eyes, brows, smile, specs: glasses } = face.parts, dizzy = n >= 20
      mouth.visible = hurt > 0 || hide > 0; smile.visible = !mouth.visible; mouth.scale.setScalar(hide > 0 ? 0.7 : 1)
      eyes.forEach((e, i) => { if (hurt > 0.04) e.scale.y = 0.14; const a = t * 9 * (i ? 1 : -1), r = dizzy ? 0.02 : 0; for (const c of e.children.slice(1)) { c.userData.x ??= c.position.x; c.userData.y ??= c.position.y; c.position.x = c.userData.x + Math.cos(a) * r; c.position.y = c.userData.y + Math.sin(a) * r } })
      brows.forEach((b, i) => { b.position.y += ((hide > 0 ? 0.07 : hurt > 0 ? -0.035 : 0) - b.position.y) * Math.min(1, dt * 18); b.rotation.z = hurt > 0 ? (i ? 0.16 : -0.16) : 0 })
      specs.to = tilt * (heat > 0.05 ? 1 : 0); glasses.rotation.z = specs.step(dt); glasses.position.y = 0.02 - Math.abs(glasses.rotation.z) * 0.12
      cheeks.forEach((c, i) => { marks[i] = Math.max(heat * 0.75, marks[i] - dt * 0.5); c.scale.setScalar(Math.max(0.001, 0.35 + marks[i] * 0.8) * (marks[i] > 0.02 ? 1 : 0.001)) })
      badge.rotation.z = flap.step(dt)
      stars.rotation.y += dt * 2.6; const big = stars.scale.x + ((dizzy ? 1 : 0.001) - stars.scale.x) * Math.min(1, dt * 5); stars.scale.setScalar(big); stars.children.forEach((s) => (s.rotation.y = t * 3))
      cushion.position.y = shield.step(dt); cushion.rotation.z = Math.sin(t * 22) * (hide > 0 ? 0.02 : 0)

      // The glove follows the pointer and swings through on a slap
      const aim = p ?? was, k = Math.sin(swing * Math.PI), ease = Math.min(1, dt * (swing < 1 ? 40 : 16))
      if (aim) { if (swing >= 1) side = aim.x > 0.14 ? 1 : -1; arm.position.x += ((swing < 1 ? 0.14 + side * (1.25 - 2.3 * k) : aim.x) - arm.position.x) * ease; arm.position.y += (Math.max(-1, Math.min(2.4, swing < 1 ? TOP - 0.35 : aim.y - 0.3)) - arm.position.y) * ease }
      arm.position.z = 1.55; arm.rotation.set(0, side * (0.75 + k * 0.5), -side * (0.3 - k * 1.1)); arm.scale.set(-side, 1, 1)
    },
    tap() { field.blur(); const p = on(glass, FRONT); if (!p) return; if (Math.hypot((p.x - 0.14) * 0.8, p.y - TOP) < 1.35) hit(p.x > 0.14 ? 1 : -1, 1); else { swing = 0; note(-4) } },
    key(k) { if (k === 'ArrowLeft' || k === 'a') hit(-1, 1); if (k === 'ArrowRight' || k === 'd') hit(1, 1); if (k === ' ') hit(-side, 1) },
  }
}
