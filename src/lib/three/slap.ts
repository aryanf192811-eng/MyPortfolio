// "Slap me": a close-up of the character, a few things to hit him with, and somewhere to put a bad day.
import { ball, box, drum, group, ring, slab, solid, tube, spin, paint, put, light, C, T, Spring } from './kit'
import { head, hood } from './person'
import { award, groan, memory, note, smack, thwack, warm } from './fx'
import { dare, today, villain } from '../dare'
import type { Ctx, Game } from './games'

const FRONT = new T.Vector3(0, 0, 1), RED = '#ee7a66', S = 1.8, TOP = 1.2, WAIT = 3
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.25 : 1
// {name} is whoever is on the badge.
const lines = ['Ow.', 'Okay. That felt personal.', '{name} did this. Not me!', 'I just fixed my hair.', 'Did you warm up for this?', 'That was the good cheek.', 'My mother will hear about this.', 'Swipe, if you really mean it.', 'I said “feedback welcome”. I meant email.', 'You could at least buy me chai first.', 'It’s the glasses, isn’t it?', 'I had plans for this face.', 'What did {name} do to you?', 'Everybody laughs until it’s their cheek.', 'I was about to compliment your shoes.', 'I can hear colours now.', 'Honestly? Lovely wrist work.', 'My teeth have swapped places.', 'Tell {name} we’re even.', 'I’ve stopped feeling it. Is that bad?', 'You’re smiling. I can tell.', 'Who am I? Who is {name}?']
const boops = ['Boop.', 'Did you just boop me?', 'That was worse than the slap.', 'My nose has done nothing wrong.', 'Honk.']
const alarms = ['Wait, wait, wait!', 'Time out!', 'One second, one second!', 'I’m calling a meeting!', 'Not the face! Okay, not again!']
const peeks = ['Is it over?', 'Has the angry person gone?', 'I was very brave in there.', 'It’s nice behind the cushion.']
const calls = ['Hi Mum. No, nothing. OW. Nothing!', 'Yes Mum, I ate.', 'That noise? Traffic.', 'No Mum, I’m at work.', 'She says I should sit up straight.', 'She says harder. MUM!']
const quips: [number, string][] = [[0, 'I’ve had handshakes that hurt more.'], [10, 'My left cheek would like a word.'], [25, 'You feel lighter. I feel swollen.'], [60, 'It’s soup for me this week.'], [120, 'Whoever annoyed you owes me flowers.'], [220, 'Let’s both go outside.']]
const any = (l: string[]) => l[Math.floor(Math.random() * l.length)]
const blame = ['Mondays', 'The printer', 'Merge conflicts', 'One small change', 'Exams', 'The Wi-Fi', 'Traffic', 'My boss']

const glove = () => group({}, box(0.62, 0.62, 0.26, C.white, {}, 0.12), ...[-0.22, -0.075, 0.075, 0.22].map((x, i) => tube([[x, 0.2, 0], [x * 1.25, [0.68, 0.8, 0.8, 0.66][i], 0.02]], 0.088, C.white)), tube([[-0.24, -0.1, 0.04], [-0.5, 0.14, 0.08]], 0.095, C.white), drum(0.3, 0.27, 0.22, C.orange, { at: [0, -0.4, 0] }))
const fish = () => group({}, ball(0.34, C.mint, { at: [0, 0.35, 0], size: [0.85, 1.7, 0.5] }), slab([[0, -0.1], [0.32, -0.5], [0, -0.38], [-0.32, -0.5]], 0.1, C.orange), slab([[0.2, 0.55], [0.5, 0.25], [0.22, 0.12]], 0.07, C.orange), ball(0.07, C.white, { at: [-0.1, 0.68, 0.14] }), ball(0.035, C.ink, { at: [-0.1, 0.68, 0.2], ink: false }))
const keyboard = () => group({}, box(0.66, 1.5, 0.12, C.black, { at: [0, 0.3, 0] }, 0.06), ...Array.from({ length: 21 }, (_, i) => box(0.15, 0.15, 0.08, i === 8 ? C.orange : C.white, { at: [(i % 3 - 1) * 0.19, -0.28 + Math.floor(i / 3) * 0.19, 0.08], ink: false }, 0.03)))
const slipper = () => group({}, slab([[-0.2, -0.5], [0.2, -0.5], [0.24, -0.1], [0.3, 0.45], [0.22, 0.85], [0, 0.95], [-0.22, 0.85], [-0.3, 0.45], [-0.24, -0.1]], 0.12, C.glow), slab([[-0.17, -0.45], [0.17, -0.45], [0.2, -0.1], [0.25, 0.45], [0.18, 0.78], [0, 0.87], [-0.18, 0.78], [-0.25, 0.45], [-0.2, -0.1]], 0.02, C.white, { at: [0, 0, 0.08], ink: false }), ...[-1, 1].map((s) => tube([[s * 0.26, 0.1, 0.06], [s * 0.2, 0.36, 0.24], [0, 0.6, 0.1]], 0.05, C.deep)))
const tools: { from: number; make: () => T.Group; spray: string[]; say: string }[] = [
  { from: 0, make: glove, spray: [C.orange, C.glow, C.white], say: '' },
  { from: 12, make: slipper, spray: [C.glow, C.deep, C.white], say: 'Is that my mother’s slipper?!' },
  { from: 30, make: fish, spray: [C.mint, C.white, '#7fc4d6'], say: 'Is that… dinner?' },
  { from: 55, make: keyboard, spray: [C.white, C.black, C.orange], say: 'Not the keyboard! Use the mouse!' },
]

// Counts the days in a row that somebody came back to do this.
const diary = (slaps: number) => {
  const total = (Number(memory.get('slaps')) || 0) + slaps, [day, run] = (memory.get('slap-days') ?? '0 0').split(' ').map(Number), now = today(), days = day === now ? run : day === now - 1 ? run + 1 : 1
  if (slaps && days > 2) award('days')
  if (slaps) { memory.set('slaps', String(total)); memory.set('slap-days', `${now} ${days}`) }
  return `${total > slaps ? ` ${total} slaps in all.` : ''}${slaps && days > 1 ? ` Day ${days} in a row.` : ''}`
}

export const slap = ({ fx, score, end, on, hit: under }: Ctx): Game => {
  warm(); light.value = 1 // even if somebody has just switched the lamp off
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
  // Mum rings. Pick up, and he can't hide while he talks.
  const dial = document.createElement('canvas'), ink = dial.getContext('2d')!; dial.width = 180; dial.height = 330
  ink.fillStyle = C.black; ink.fillRect(0, 0, 180, 330); ink.textAlign = 'center'; ink.fillStyle = '#fff'; ink.font = '800 58px Gabarito, sans-serif'; ink.fillText('Mum', 90, 110); ink.font = '600 24px Figtree, sans-serif'; ink.fillText('calling…', 90, 148); ink.fillStyle = '#4fbf73'; ink.beginPath(); ink.arc(90, 250, 38, 0, 7); ink.fill()
  const phone = group({ at: [2.05, -1.02, 1.35], turn: [-0.12, -0.25, 0] }, box(0.68, 1.22, 0.1, C.white, {}, 0.05), put(new T.Mesh(new T.PlaneGeometry(0.58, 1.06), paint('#fff', { pic: new T.CanvasTexture(dial), glow: 1 })), { at: [0, 0, 0.06] })); phone.scale.setScalar(0.001)
  // Ignore her, and her slipper arrives by air
  const chappal = group({ at: [9, 0, 0] }, tools[1].make()); chappal.scale.setScalar(1.25)
  const glass = group({ at: [0, 0, 1.4] }), arm = group({ at: [2.4, 0.6, 1.5] }), root = group({}, chappal, phone, him, ...hands, desk, cushion, stars, glass, arm)
  let tool = 0; arm.add(tools[0].make())

  const yaw = new Spring(0, 0, 120, 7), roll = new Spring(0, 0, 130, 7), puff = new Spring(1, 1, 320, 10), specs = new Spring(0, 0, 160, 6), shield = new Spring(-4, -4, 260, 20), flap = new Spring(0.05, 0.05, 90, 4), pop = new Spring(0, 0, 200, 12)
  let n = 0, t = 0, side = 1, swing = 1, hurt = 0, heat = 0, tilt = 0, idle = 0, next = 9, hide = 0, up = 0, rest = 0, was: T.Vector3 | null = null, over = false, hinted = false, hits = 0, quiet = 0, ring = 0, wait = 7, call = 0, off = 0, fell = 1, boop = 0, beaten = false, acting = -1, fly = 0
  const marks = [0, 0]

  const field = document.createElement('input'), help = document.createElement('datalist')
  field.type = 'text'; field.maxLength = 18; field.placeholder = 'Who annoyed you?'; field.setAttribute('aria-label', 'Who or what annoyed you? It goes on the badge.'); field.setAttribute('list', 'blame'); field.autocomplete = 'off'
  help.id = 'blame'; help.append(...blame.map((value) => Object.assign(document.createElement('option'), { value })))
  const rival = dare(), first = rival?.name ?? villain(); write(first)
  const name = () => field.value.trim() || first
  // Special lines stay up for a few slaps, so there is time to read them.
  const say = (text: string, keep = 0) => { if (keep) quiet = hits + keep; score(n, `${n}  ${text.replace('{name}', name())}`) }
  const answer = () => { award('mum'); ring = 0; pop.to = 0; call = 6; hide = 0; up = 0; shield.to = -4; next = 9; idle = 0; note(9); fx.burst(new T.Vector3(1.9, -0.6, 1.6), 16, [C.leaf, C.mint]); say(`${calls[0]} (double slaps!)`, 3) }
  field.addEventListener('input', () => write(name())); field.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.stopPropagation(); field.blur() } })

  const finish = (why: string) => { if (over) return; over = true; if (n) groan(); end(`${quips.filter(([min]) => n >= min).at(-1)![1]}${why}${diary(n)}`) }
  const hit = (s: number, power: number, nose = false) => {
    if (over || rest > 0) return
    rest = 0.07; side = s; swing = 0
    if (hide > 0 && up > 0.22) { // he saw it coming
      puff.hit(-3); shield.hit(-7); thwack(0.3); award('cushion'); fx.burst(new T.Vector3(0.14, TOP, 2), 30, [C.white, C.mint], 1.3); return finish(' Then you fought a cushion, and lost.')
    }
    hits++; n += call > 0 ? 2 : 1; idle = 0; hinted = false; heat = Math.min(1, heat + 0.07); hurt = 0.28; if (!nose) marks[s > 0 ? 1 : 0] = 1; tilt = -s * Math.min(0.42, 0.08 + Math.min(n, 30) * 0.014)
    if (nose) { boop = 0.35; power = 0.25; s *= 0.2 }
    yaw.hit(-s * 13 * power * calm); roll.hit(s * 4.5 * power * calm); puff.hit(-4 * power * calm); specs.hit(-s * 7 * calm); flap.hit(2.5 * calm)
    if (nose) { note(12, 0.1); note(7, 0.3) } else smack(power, Math.min(1, n / 60), call > 0); if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(18)
    fx.burst(new T.Vector3(0.14 + s * 0.8, TOP - 0.1, 1.2), Math.min(26, 8 + Math.floor(n / 4)), tools[tool].spray, 1 + Math.min(0.5, n * 0.01))
    if (n >= (tools[tool + 1]?.from ?? Infinity)) { arm.clear(); arm.add(tools[++tool].make()); fx.burst(new T.Vector3(0.14, TOP + 0.6, 1.4), 44, undefined, 1.6); return say(tools[tool].say, 4) }
    if ((hits === 22 || hits % 50 === 0) && off <= 0) { off = 2.4; fell = -s; return say('My glasses! Who’s there?', 4) }
    if (rival?.beat && n > rival.beat && !beaten) { beaten = true; award('dare'); fx.burst(new T.Vector3(0.14, TOP + 0.6, 1.4), 60, undefined, 1.8); [5, 7, 9, 12].forEach((k, i) => setTimeout(() => note(k, 0.3), i * 90)); return say(`You beat ${rival.beat}! Go and tell them.`, 6) }
    if (nose) { award('boop'); return say(any(boops), 2) }
    if (hits > quiet) say(call > 0 ? calls[1 + Math.floor(hits / 3) % (calls.length - 1)] : lines[Math.floor((hits - 1) / 3) % lines.length]); else score(n, undefined, true)
  }

  return {
    root, solo: true, tools: [field, help], name,
    intro: rival ? rival.beat ? `${rival.name} got ${rival.beat} slaps. Beat that.` : `Go on, slap ${rival.name}.` : `Today’s villain: ${first}. Click my face!`,
    // For the picture: everything out of the way, and all the damage on show
    pose(who) {
      write(who ?? name()); arm.visible = phone.visible = chappal.visible = false; cushion.position.y = -4; stars.scale.setScalar(1); stars.rotation.y = 0.4; skull.rotation.set(0, 0.16, 0.1); skull.scale.setScalar(1); face.group.rotation.set(0, 0, 0); badge.rotation.z = 0.05
      cheeks.forEach((c) => c.scale.setScalar(1.15)); mouth.visible = true; mouth.scale.setScalar(1); const { smile, eyes, specs: glasses } = face.parts; smile.visible = false; glasses.position.set(0, -0.02, 0.515); glasses.rotation.z = -0.3; eyes[0].scale.y = 0.14; eyes[1].scale.y = 1
    },
    act(who) { field.value = who; write(who); acting = 0 }, // the six-second film: a bit of everything
    stop: () => finish(''),
    tick(dt) {
      if (acting >= 0) { const was = acting; acting += dt; next = wait = 99; const beat = (s: number) => Math.floor((s - 0.35) / (s > 3.4 ? 0.24 : 0.36)); if (acting < 4.7 && acting > 0.35 && beat(acting) !== beat(was)) { if (acting > 1.3 && n < 11) n = 11; if (acting > 2.4 && n < 29) n = 29; if (acting > 3.4 && n < 54) n = 54; hit(-side, 1.15) } }
      t += dt; rest -= dt; hurt -= dt; heat = Math.max(0, heat - dt * 0.07); swing = Math.min(1, swing + dt / 0.26)
      const p = acting >= 0 ? null : on(glass, FRONT)
      // A fast swipe across the face counts too, and hits harder
      if (p && was && !over && rest <= 0) { const v = (p.x - was.x) / dt, mid = 0.14; if (Math.abs(v) > 11 && (p.x - mid) * (was.x - mid) <= 0 && Math.abs(p.y - TOP) < 1.2) { hit(Math.sign(-v), Math.min(1.6, Math.abs(v) / 14)); rest = 0.12 } }
      if (p) { was = was ?? new T.Vector3(); was.copy(p) }

      // Hiding: he warns you, then the cushion comes up
      if (hide > 0) { up += dt; hide -= dt; if (hide <= 0) { shield.to = -4; up = 0; next = 2.4 + Math.random() * 3.2; idle = 0; say(any(peeks), 2) } }
      else if (n >= 8 && call <= 0 && ring <= 0 && (next -= dt) < 0 && idle < 1) { hide = 1.15 + Math.random() * 0.7; up = 0; shield.to = TOP - 0.05; say(any(alarms)) }
      else if (n && document.activeElement !== field && (idle += dt) > WAIT) finish(' Three quiet seconds. Look at you, healing.')
      // The phone rings now and then, once the streak is going
      call -= dt
      if (ring > 0) { if ((ring -= dt) <= 0) { pop.to = 0; wait = 14 + Math.random() * 8; fly = 0.95; hide = 0; up = 0; shield.to = -4; next = 5; idle = 0; say('You ignored my mum. DUCK!', 4) } }
      else if (n >= 14 && hide <= 0 && call <= 0 && (wait -= dt) < 0 && idle < 1) { ring = 4; wait = 16 + Math.random() * 10; pop.to = 1; note(12); setTimeout(() => note(14), 160); say('That’s my mum. Don’t pick up!', 5) }
      if (fly > 0) {
        fly -= dt; idle = 0; const k = 1 - Math.max(0, fly) / 0.95; chappal.position.set(4.6 - 3.9 * k, TOP + 0.2 + Math.sin(k * Math.PI) * 1.1, 2.4 - 1.5 * k); chappal.rotation.z = k * 13 * (calm < 1 ? 0.1 : 1)
        if (fly <= 0) { rest = 0; n += 4; hit(1, 1.6); groan(0.9); quiet = hits + 4; award('chappal'); fx.burst(new T.Vector3(0.5, TOP, 1.5), 50, undefined, 1.7); say('Mum’s slipper! From another city! Plus five.', 4); chappal.position.x = 9 }
      }
      phone.scale.setScalar(Math.max(0.001, pop.step(dt))); phone.rotation.z = ring > 0 ? Math.sin(t * 46) * 0.07 * calm : 0
      if (idle > WAIT - 1.3 && !hinted && hide <= 0) { hinted = true; say('Are we friends now?') }

      face.look(t, dt, { x: p && hide <= 0 ? Math.max(-1, Math.min(1, p.x / 2.5)) : 0, y: 0 }, [0, 0.04])
      skull.rotation.y = Math.max(-1.25, Math.min(1.25, yaw.step(dt))); skull.rotation.z = Math.max(-0.6, Math.min(0.6, roll.step(dt)))
      const q = Math.max(0.75, Math.min(1.2, puff.step(dt))); skull.scale.set(q, 2 - q, 1)
      const { eyes, brows, smile, nose, specs: glasses } = face.parts, dizzy = n >= 20
      mouth.visible = hurt > 0 || hide > 0; smile.visible = !mouth.visible; mouth.scale.setScalar(hide > 0 ? 0.7 : 1)
      eyes.forEach((e, i) => { if (hurt > 0.04) e.scale.y = 0.14; const a = t * 9 * (i ? 1 : -1), r = dizzy ? 0.02 : 0; for (const c of e.children.slice(1)) { c.userData.x ??= c.position.x; c.userData.y ??= c.position.y; c.position.x = c.userData.x + Math.cos(a) * r; c.position.y = c.userData.y + Math.sin(a) * r } })
      brows.forEach((b, i) => { b.position.y += ((hide > 0 ? 0.07 : hurt > 0 ? -0.035 : 0) - b.position.y) * Math.min(1, dt * 18); b.rotation.z = hurt > 0 ? (i ? 0.16 : -0.16) : 0 })
      specs.to = tilt * (heat > 0.05 ? 1 : 0); glasses.rotation.z = specs.step(dt); glasses.position.set(0, 0.02 - Math.abs(glasses.rotation.z) * 0.12, 0.515)
      if (off > 0) { // off they go, and a moment later he finds them
        off -= dt; const a = 2.4 - off; if (off > 0) { glasses.position.set(fell * a * 1.5, 0.02 + a * 1.9 - a * a * 2.8, 0.515 + a * 0.4); glasses.rotation.z = -fell * a * 7 } else { specs.hit(4); note(8) }
      }
      boop -= dt; nose.scale.set(0.72, 1.05, 1).multiplyScalar(boop > 0 ? 1 + Math.sin(boop * 9) * 0.5 : 1)
      cheeks.forEach((c, i) => { marks[i] = Math.max(heat * 0.75, marks[i] - dt * 0.5); c.scale.setScalar(Math.max(0.001, 0.35 + marks[i] * 0.8) * (marks[i] > 0.02 ? 1 : 0.001)) })
      badge.rotation.z = flap.step(dt)
      stars.rotation.y += dt * 2.6; const big = stars.scale.x + ((dizzy ? 1 : 0.001) - stars.scale.x) * Math.min(1, dt * 5); stars.scale.setScalar(big); stars.children.forEach((s) => (s.rotation.y = t * 3))
      cushion.position.y = shield.step(dt); cushion.rotation.z = Math.sin(t * 22) * (hide > 0 ? 0.02 : 0)

      // The glove follows the pointer and swings through on a slap
      const aim = acting >= 0 ? new T.Vector3(0.14 + side, TOP, 0) : p ?? was, k = Math.sin(swing * Math.PI), ease = Math.min(1, dt * (swing < 1 ? 40 : 16))
      if (aim) { if (swing >= 1) side = aim.x > 0.14 ? 1 : -1; arm.position.x += ((swing < 1 ? 0.14 + side * (1.25 - 2.3 * k) : aim.x) - arm.position.x) * ease; arm.position.y += (Math.max(-1, Math.min(2.4, swing < 1 ? TOP - 0.35 : aim.y - 0.3)) - arm.position.y) * ease }
      arm.position.z = 1.55; arm.rotation.set(0, side * (0.75 + k * 0.5), -side * (0.3 - k * 1.1)); arm.scale.set(-side, 1, 1)
    },
    tap() { field.blur(); if (ring > 0 && under([phone]) === 0) return answer(); const p = on(glass, FRONT); if (!p) return; if (Math.hypot(p.x - 0.14, p.y - TOP + 0.1) < 0.17) return hit(p.x > 0.14 ? 1 : -1, 1, true); if (Math.hypot((p.x - 0.14) * 0.8, p.y - TOP) < 1.35) hit(p.x > 0.14 ? 1 : -1, 1); else { swing = 0; note(-4) } },
    key(k) { if (k === 'ArrowLeft' || k === 'a') hit(-1, 1); if (k === 'ArrowRight' || k === 'd') hit(1, 1); if (k === ' ') hit(-side, 1); if (k === 'ArrowUp' || k === 'w') hit(-side, 1, true); if ((k === 'ArrowDown' || k === 's') && ring > 0) answer() },
  }
}
