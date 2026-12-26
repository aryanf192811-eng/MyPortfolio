// Small games. Each one lives inside a scene, is loaded only when somebody presses Play, and runs on frame time, so it pauses off screen.
import { ball, box, group, solid, tube, C, T, type Built } from './kit'
import { craft, mortar } from './person'
import { note, type Fx } from './fx'
import { slap } from './slap'

export type Ctx = {
  built: Built; fx: Fx
  score: (n: number, text?: string, keep?: boolean) => void // keep: count, but leave the words up
  end: (quip: string) => void
  on: (o: T.Object3D, normal?: T.Vector3) => T.Vector3 | null // where the pointer touches a flat surface of o
  hit: (objects: T.Object3D[]) => number // which object is under the pointer
}
export type Game = { root: T.Object3D; solo?: boolean; tick: (dt: number) => void; tap?: () => void; key?: (k: string) => void; tools?: HTMLElement[]; stop?: () => void; intro?: string; name?: () => string; pose?: (name?: string) => void; act?: (name: string) => void } // stop: a game where stopping still counts
const FRONT = new T.Vector3(0, 0, 1)
const rank = (n: number, steps: [number, string][]) => steps.filter(([min]) => n >= min).at(-1)![1]
const star5 = new T.ExtrudeGeometry(new T.Shape(Array.from({ length: 10 }, (_, i) => new T.Vector2(Math.sin(i * Math.PI / 5), Math.cos(i * Math.PI / 5)).multiplyScalar(i % 2 ? 0.11 : 0.23))), { depth: 0.08, bevelEnabled: false }).center()
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))
const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] }

// Home: bugs crawl over the glass. Squash as many as you can in 25 seconds.
const bugs = ({ built, fx, score, end, on }: Ctx): Game => {
  const root = group({ at: [0, 0, 2.2] }), all: { g: T.Group; a: number; legs: T.Object3D }[] = []
  let n = 0, left = 25, wait = 0
  const add = () => {
    const legs = group({}, ...[-0.13, 0, 0.13].map((y) => tube([[-0.24, y - 0.04, 0], [0, y, 0.02], [0.24, y - 0.04, 0]], 0.014, C.ink, { ink: false })))
    const g = group({ at: [Math.random() < 0.5 ? -2 : 2, -1 + Math.random() * 3, 0] }, legs, ball(0.17, C.leaf, { size: [0.85, 1.15, 0.6] }), ball(0.1, C.black, { at: [0, 0.2, 0.02] }), tube([[0, -0.17, 0.1], [0, 0.1, 0.11]], 0.008, C.ink, { ink: false }), ...[-1, 1].map((s) => ball(0.03, C.white, { at: [s * 0.05, 0.25, 0.09], ink: false })))
    root.add(g); all.push({ g, legs, a: Math.random() * 6.3 })
  }
  const squash = (i: number) => { const [b] = all.splice(i, 1); root.remove(b.g); fx.burst(b.g.getWorldPosition(new T.Vector3()), 14, [C.leaf, C.mint, C.black]); score(++n); note(n % 15); built.cheer?.() }
  return {
    root,
    tick(dt) {
      left -= dt; wait -= dt
      if (wait < 0 && all.length < 8) { add(); wait = Math.max(0.3, 1 - n * 0.03) }
      for (const b of all) {
        b.a += (Math.random() - 0.5) * 9 * dt; const p = b.g.position, v = (0.65 + n * 0.035) * dt
        p.x += -Math.sin(b.a) * v; p.y += Math.cos(b.a) * v
        if (Math.abs(p.x) > 2.1) { b.a = -b.a; p.x = clamp(p.x, -2.1, 2.1) } if (p.y < -1.3 || p.y > 2.3) { b.a = Math.PI - b.a; p.y = clamp(p.y, -1.3, 2.3) }
        b.g.rotation.z = b.a; b.legs.rotation.z = Math.sin(left * 30) * 0.2
      }
      if (left <= 0) end(rank(n, [[0, 'The bugs have asked for you by name.'], [8, 'Not bad. Two of those were features.'], [16, 'Somewhere, a tester is crying happy tears.'], [26, 'You frighten me a little.']]))
    },
    tap() { const p = on(root, FRONT); if (!p) return; let best = -1, d = 0.45; all.forEach((b, i) => { const x = Math.hypot(b.g.position.x - p.x, b.g.position.y - p.y); if (x < d) { d = x; best = i } }); if (best < 0) note(-4); else squash(best) },
    key(k) { if (k === ' ' && all.length) squash(0) },
  }
}

// Server: drawers slide out as things fail. Push them back before all four are open.
const uptime = ({ built, fx, score, end, hit }: Ctx): Game => {
  const drawers = built.parts!, root = group(); let n = 0, wait = 0.5
  drawers.forEach((d) => (d.s.to = 0))
  const shut = (i: number) => { const d = drawers[i]; if (!d?.s.to) return note(-4); d.s.to = 0; d.s.hit(-3); fx.burst(d.g.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0, 0.8)), 10); score(++n); note(n % 15) }
  return {
    root,
    tick(dt) {
      wait -= dt
      const shutOnes = drawers.filter((d) => !d.s.to)
      if (wait < 0) { const d = shutOnes[Math.floor(Math.random() * shutOnes.length)]; if (d) { d.s.to = 0.85; d.s.hit(2) } wait = Math.max(0.26, 0.95 - n * 0.022) }
      if (!shutOnes.length) { drawers.forEach((d) => (d.s.to = 0)); end(rank(n, [[0, 'Everything is down. Act natural.'], [12, 'It lasted longer than my New Year plans.'], [28, 'Tonight you may sleep.'], [45, 'Please come and work nights with me.']])) }
    },
    tap: () => shut(hit(drawers.map((d) => d.g))),
    key(k) { if ('1234'.includes(k)) shut(+k - 1); if (k === ' ') shut(drawers.findIndex((d) => d.s.to)) },
  }
}

// Python: the snake follows the pointer. Eat, grow, don't bite yourself.
const slither = ({ fx, score, end, on }: Ctx): Game => {
  const X = 2.05, Z = 1.65, root = group({ at: [0, -0.15, 0], turn: [1.02, 0, 0] }, box(4.6, 0.16, 3.8, C.white, { at: [0, -0.24, 0] }, 0.08), box(4.3, 0.04, 3.5, '#d9efe7', { at: [0, -0.16, 0], ink: false }, 0.02))
  const apple = group({ at: [1.1, 0, -0.6] }, ball(0.16, C.deep), ball(0.07, C.leaf, { at: [0.05, 0.16, 0], size: [1.4, 0.5, 0.8], ink: false }))
  const face = group({}, ball(0.2, C.orange, { size: [1, 0.85, 1.2] }), ...[-1, 1].flatMap((s) => [ball(0.07, C.white, { at: [s * 0.1, 0.12, 0.1] }), ball(0.034, C.ink, { at: [s * 0.1, 0.17, 0.13], ink: false })]))
  const body: T.Object3D[] = [], trail: [number, number][] = []; root.add(apple, face)
  let x = -1.2, z = 0.6, a = Math.PI / 2, n = 0, len = 6, steer: [number, number] | null = null, old = '', age = 0
  root.scale.setScalar(0.84)
  return {
    root, solo: true,
    tick(dt) {
      age += dt
      const p = on(root), sign = p ? `${p.x.toFixed(2)},${p.z.toFixed(2)}` : ''
      if (sign !== old) { old = sign; if (age > 0.3) steer = null }
      const want = steer ? Math.atan2(steer[0], steer[1]) : p && Math.hypot(p.x - x, p.z - z) > 0.12 ? Math.atan2(p.x - x, p.z - z) : a
      a += clamp(Math.atan2(Math.sin(want - a), Math.cos(want - a)), -5.2 * dt, 5.2 * dt)
      const v = (1.65 + n * 0.035) * dt; x = clamp(x + Math.sin(a) * v, -X, X); z = clamp(z + Math.cos(a) * v, -Z, Z)
      if (!trail.length || Math.hypot(trail[0][0] - x, trail[0][1] - z) > 0.04) trail.unshift([x, z])
      face.position.set(x, 0.03, z); face.rotation.y = a; apple.position.y = Math.sin(age * 4) * 0.05
      while (body.length < len) { const b = ball(0.155, body.length % 2 ? C.orange : C.mint); body.push(b); root.add(b) }
      let run = 0, i = 0, px = x, pz = z
      for (const [tx, tz] of trail) { run += Math.hypot(tx - px, tz - pz); px = tx; pz = tz; while (i < len && run >= (i + 1) * 0.21) body[i++].position.set(tx, -0.02, tz) }
      for (; i < len; i++) body[i].position.set(px, -0.02, pz)
      trail.length = Math.min(trail.length, len * 7 + 10)
      if (Math.hypot(apple.position.x - x, apple.position.z - z) < 0.33) {
        fx.burst(apple.getWorldPosition(new T.Vector3()), 14, [C.deep, C.orange, C.leaf]); note(++n % 15); score(n); len += 2
        do apple.position.set((Math.random() * 2 - 1) * (X - 0.2), 0, (Math.random() * 2 - 1) * (Z - 0.2)); while (Math.hypot(apple.position.x - x, apple.position.z - z) < 0.9)
      }
      if (age > 1.5 && body.slice(6).some((b) => Math.hypot(b.position.x - x, b.position.z - z) < 0.17)) { fx.burst(face.getWorldPosition(new T.Vector3()), 24); end(rank(n, [[0, 'You bit yourself. We’ve all had that lunch.'], [6, 'Full, happy, slightly bitten.'], [14, 'That’s not a snack. That’s a wedding buffet.'], [25, 'Somebody loosen its belt.']])) }
    },
    key(k) { if (arrows[k]) steer = arrows[k] },
  }
}

// Fundamentals: drop each layer on the last. What hangs over is cut off. Last in, first out.
const stack = ({ fx, score, end }: Ctx): Game => {
  const H = 0.34, root = group({ turn: [0, 0.7, 0] }), tower = group({ at: [0, -1.5, 0] }), bits: { m: T.Object3D; v: number }[] = []; root.add(tower); root.scale.setScalar(0.68)
  const paints = [C.mint, C.white, C.orange]
  let w = 2.1, d = 2.1, x = 0, z = 0, n = 0, t = 0, row = 0
  const block = (w: number, d: number, i: number, at: [number, number, number]) => box(w, H, d, paints[i % 3], { at }, 0.04)
  tower.add(box(2.1, 0.9, 2.1, C.black, { at: [0, -0.62, 0] }, 0.05))
  let cur = block(w, d, 0, [-3, 0, 0]); tower.add(cur)
  return {
    root, solo: true,
    tick(dt) {
      t += dt * (1.25 + n * 0.03)
      const s = Math.sin(t - Math.PI / 2) * 2.5
      if (n % 2) { cur.position.z = s; cur.position.x = x } else { cur.position.x = s; cur.position.z = z }
      tower.position.y += (-1.5 - Math.max(0, n - 3) * H - tower.position.y) * Math.min(1, dt * 6)
      for (const b of bits) { b.v -= 9 * dt; b.m.position.y += b.v * dt; b.m.rotation.z += dt * 2 }
      while (bits.length && bits[0].v < -9) tower.remove(bits.shift()!.m)
    },
    tap() {
      const side = n % 2, off = side ? cur.position.z - z : cur.position.x - x, size = side ? d : w, keep = size - Math.abs(off), y = n * H
      if (keep <= 0.04) { bits.push({ m: cur, v: 0 }); note(-5, 0.5); return end(rank(n, [[0, 'Gravity says hello.'], [6, 'Taller than my patience.'], [14, 'My laundry looks like this. It’s also leaning.'], [24, 'The pilots have been told.']])) }
      tower.remove(cur)
      const top = () => tower.localToWorld(new T.Vector3(x, y, z))
      if (Math.abs(off) < 0.13) { row++; note(4 + row); fx.burst(top(), 10 + row * 4) } // dead centre, nothing lost
      else {
        row = 0; note(n % 5)
        const cut = Math.abs(off), sign = Math.sign(off)
        if (side) d = keep; else w = keep
        if (side) z += off / 2; else x += off / 2
        const bit = block(side ? w : cut, side ? cut : d, n, side ? [x, y, z + sign * (keep + cut) / 2] : [x + sign * (keep + cut) / 2, y, z])
        tower.add(bit); bits.push({ m: bit, v: 0 })
      }
      tower.add(block(w, d, n, [x, y, z])); score(++n); t = 0
      if (tower.children.length > 26) tower.remove(tower.children[1])
      cur = block(w, d, n, [n % 2 ? x : -3, n * H, n % 2 ? -3 : z]); tower.add(cur)
    },
    key(k) { if (k === ' ') this.tap!() },
  }
}

// Parul University: keep the cap in the air until graduation.
const juggle = ({ fx, score, end, on }: Ctx): Game => {
  const hat = mortar(), root = group({}, hat); hat.scale.setScalar(0.62); hat.position.y = 0.2
  let vx = 0.5, vy = 2.5, n = 0, spin = 1.5
  const kick = (off: number) => { vy = 4.7 + Math.min(1, n * 0.03); vx = clamp(vx * 0.3 - off * 3.4, -2.6, 2.6); spin = -vx * 2 + 1; score(++n); note(n % 15); fx.burst(hat.getWorldPosition(new T.Vector3()), 8) }
  return {
    root, solo: true,
    tick(dt) {
      vy -= (6.2 + n * 0.14) * dt; const p = hat.position; p.y += vy * dt; p.x += vx * dt
      if (Math.abs(p.x) > 1.9) { p.x = clamp(p.x, -1.9, 1.9); vx = -vx }
      hat.rotation.z = -vx * 0.18; hat.rotation.y += spin * dt; hat.rotation.x = 0.35
      if (p.y < -2.3) end(rank(n, [[0, 'Caught by the floor. Safe hands.'], [8, 'Your parents are clapping politely.'], [18, 'Your parents are now telling strangers.'], [32, 'Let it go. You graduated.']]))
    },
    tap() { const p = on(root, FRONT); if (p && Math.hypot(p.x - hat.position.x, p.y - hat.position.y) < 0.95) kick(p.x - hat.position.x); else note(-4) },
    key(k) { if (k === ' ' && vy < 0) kick((Math.random() - 0.5) * 0.4) },
  }
}

// Work: fly the rocket. Catch stars, miss the legacy code.
const fly = ({ fx, score, end, on }: Ctx): Game => {
  const ship = craft(), root = group({}, ship), things: { m: T.Object3D; star: boolean }[] = []; ship.scale.setScalar(0.42); ship.position.set(0, -1.45, 0)
  const wind = Array.from({ length: 12 }, () => box(0.025, 0.5, 0.025, C.mint, { at: [(Math.random() * 2 - 1) * 2.2, (Math.random() * 2 - 1) * 2.6, -0.6], ink: false }, 0.01)); root.add(...wind)
  let n = 0, age = 0, wait = 0.4, steer = 0, old = 0, goal = 0
  return {
    root, solo: true,
    tick(dt) {
      age += dt; wait -= dt
      const p = on(root, FRONT)
      if (p && Math.abs(p.x - old) > 0.01) { old = p.x; steer = 0; goal = p.x }
      goal = clamp(goal + steer * 3.6 * dt, -1.9, 1.9)
      const dx = goal - ship.position.x; ship.position.x += dx * Math.min(1, dt * 9); ship.rotation.z = clamp(-dx * 0.7, -0.5, 0.5); ship.rotation.y += dt * 2
      ship.children.at(-1)!.scale.y = 1 + Math.sin(age * 40) * 0.25
      for (const w of wind) { w.position.y -= (4 + age * 0.12) * dt; if (w.position.y < -2.7) w.position.set((Math.random() * 2 - 1) * 2.2, 2.7, -0.6) }
      if (wait < 0) {
        const star = Math.random() < 0.42, m = star ? solid(star5, C.glow) : solid(new T.IcosahedronGeometry(0.2 + Math.random() * 0.14, 0), C.black)
        m.position.set((Math.random() * 2 - 1) * 1.9, 2.7, 0); root.add(m); things.push({ m, star }); wait = Math.max(0.2, 0.62 - age * 0.009)
      }
      for (let i = things.length; i--;) {
        const { m, star } = things[i]; m.position.y -= (1.9 + age * 0.05) * dt; if (!star) m.rotation.x += dt * 2; m.rotation.y += dt * 3
        const near = Math.hypot(m.position.x - ship.position.x, (m.position.y - ship.position.y) * 0.75) < (star ? 0.45 : 0.36)
        if (near && star) { score(++n); note(n % 15); fx.burst(m.position, 10, [C.glow, C.orange]) }
        if (near || m.position.y < -2.6) { root.remove(m); things.splice(i, 1) }
        if (near && !star) { fx.burst(ship.position, 34, [C.orange, C.glow, C.white, C.black], 1.4); note(-5, 0.5); return end(rank(n, [[0, 'In fairness, the rock was there first.'], [8, 'High enough to lose signal. Bliss.'], [18, 'You can see your problems from here. Tiny.'], [30, 'Bring back snacks.']])) }
      }
    },
    key(k) { if (arrows[k]) steer = arrows[k][0] },
  }
}

export const games: Record<string, (c: Ctx) => Game> = { lounge: bugs, server: uptime, snake: slither, chip: stack, cap: juggle, rocket: fly, slap }
