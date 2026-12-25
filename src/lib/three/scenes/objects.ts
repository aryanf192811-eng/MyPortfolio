// The rest of the cast. Each one is a toy: drag it round, poke it, watch it settle.
import { ball, box, drum, group, paint, ring, screen, shadow, slab, solid, spin, tube, C, T, Spring, type Built } from '../kit'
import { craft, head, hood, mortar, mug } from '../person'
import { note } from '../fx'

const floor = (w = 1.7, d = 0.9, y = -1.35) => shadow(w, d, { at: [0, y, 0] })
const wave = (t: number, n = 1, a = 0.05) => Math.sin(t * n) * a

// A monitor or phone showing a real screenshot. data-pic holds the picture.
export const monitor = (el: HTMLElement): Built => {
  const nod = new Spring(0, 0, 120, 6), flip = new Spring(0, 0, 40, 7)
  const top = group({ at: [0, 0.32, 0] }, box(3.5, 2.28, 0.16, C.black, {}, 0.09), screen(3.3, 2.06, el.dataset.pic!, { at: [0, 0.02, 0.085] }))
  const root = group({ at: [0, 0.08, 0] }, floor(1.7, 0.75, -1.42), top, box(0.42, 0.62, 0.12, C.white, { at: [0, -1.05, -0.06] }), box(1.35, 0.1, 0.72, C.white, { at: [0, -1.37, 0.05] }, 0.05))
  return { root, eye: [0, 0.35, 8.1], aim: [0, -0.02, 0], fov: 25, yaw: 0.9, pitch: 0.5, springs: [nod, flip], toys: [{ on: root, poke: () => { nod.hit(2.4); flip.to += Math.PI * 2 }, hover: (o) => o && nod.hit(1.1) }], tick: (_t, dt) => { top.rotation.x = nod.step(dt); top.rotation.y = flip.step(dt) } }
}
export const phone = (el: HTMLElement): Built => {
  const hop = new Spring(0, 0, 150, 7), flip = new Spring(0, 0, 40, 7)
  const p = group({ turn: [0, 0, 0.1] }, box(1.42, 2.98, 0.17, C.black, {}, 0.12), screen(1.28, 2.77, el.dataset.pic!, { at: [0, 0, 0.09] }))
  const root = group({}, floor(1, 0.5, -1.75), p)
  return { root, eye: [0, 0.3, 8.7], fov: 25, yaw: 1, pitch: 0.5, springs: [hop, flip], toys: [{ on: root, poke: () => { hop.hit(4); flip.to += Math.PI * 2 }, hover: (o) => o && hop.hit(1.8) }], tick: (t, dt) => { p.position.y = wave(t, 1.3, 0.05) + hop.step(dt) * 0.4; p.rotation.y = hop.x * 1.6 + flip.step(dt) } }
}

// Backend: a rack whose drawers open, and a database beside it.
export const server = (): Built => {
  const lamps: T.ShaderMaterial[] = []
  const drawers = [0, 1, 2, 3].map((i) => {
    const s = new Spring(0, 0, 130, 10), g = group({ at: [0, 0.98 - i * 0.62, 0] }, box(1.62, 0.52, 1.1, i === 1 ? C.orange : C.white, {}, 0.05))
    for (let k = 0; k < 3; k++) { const m = paint(k ? C.leaf : C.orange, { glow: 1, flat: 1 }); lamps.push(m); g.add(ball(0.055, C.leaf, { at: [-0.6 + k * 0.17, 0, 0.56], mat: m, ink: false })) }
    g.add(box(0.62, 0.07, 0.04, i === 1 ? C.deep : C.mint, { at: [0.36, 0, 0.56], ink: false }, 0.02)); return { s, g }
  })
  const plates = [0, 1, 2].map((i) => ({ s: new Spring(0, 0, 160, 8), g: group({ at: [1.65, -0.98 + i * 0.46, 0.45] }, drum(0.56, 0.56, 0.4, i === 2 ? C.orange : C.mint)) }))
  const root = group({ at: [-0.38, 0.12, 0], turn: [0, 0.42, 0] }, shadow(2, 1.05, { at: [0.45, -1.42, 0.1] }), box(1.86, 2.75, 1.05, C.black, { at: [0, 0.05, -0.1] }, 0.08), ...drawers.map((d) => d.g), ...plates.map((d) => d.g))
  return { root, parts: drawers, eye: [0, 1.1, 9.2], fov: 26, yaw: 0.8, springs: [...drawers, ...plates].map((d) => d.s),
    toys: [...drawers.map((d) => ({ on: d.g, poke: () => { d.s.to = d.s.to ? 0 : 0.75 }, hover: (o: boolean) => { if (d.s.to < 0.7) d.s.to = o ? 0.2 : 0 } })), ...plates.map((d) => ({ on: d.g, poke: () => d.s.hit(5), hover: (o: boolean) => o && d.s.hit(2.6) }))],
    tick: (t, dt) => { drawers.forEach((d) => (d.g.position.z = d.s.step(dt))); plates.forEach((d, i) => (d.g.position.y = -0.98 + i * 0.46 + Math.abs(d.s.step(dt)))); lamps.forEach((m, i) => (m.uniforms.flat_.value = Math.sin(t * (2 + i * 0.7)) > 0 ? 1 : 0.2, m.uniforms.glow.value = Math.sin(t * (2 + i * 0.7)) > 0 ? 1 : 0)) } }
}

// At the desk by the window, with a mug.
export const desk = (): Built => {
  const face = head(), sip = new Spring(0, 0, 60, 9), blind = new Spring(0, 0, 90, 4)
  const body = spin([[0, 0], [0.62, 0.02], [0.66, 0.4], [0.6, 0.78], [0.42, 1.02], [0.17, 1.14], [0, 1.15]], C.hoodie, { size: [1, 1, 0.68], at: [0, -1.02, 0] })
  face.group.position.set(0, 0.62, 0.05); face.group.scale.setScalar(0.98)
  const cup = mug({ at: [0, 0, 0] }), hand = group({ at: [-0.3, -0.62, 0.72] }, cup, ball(0.13, C.skin, { at: [-0.16, -0.02, 0.06] }))
  const arms = group({}, tube([[-0.56, -0.2, 0], [-0.84, -0.7, 0.25]], 0.18, C.hoodie), tube([[-0.84, -0.72, 0.27], [-0.7, -0.86, 0.56], [-0.55, -0.76, 0.7]], 0.14, C.hoodie), tube([[0.56, -0.2, 0], [0.86, -0.72, 0.25]], 0.18, C.hoodie), tube([[0.86, -0.75, 0.27], [0.62, -0.88, 0.64], [0.32, -0.9, 0.78]], 0.13, C.hoodie), ball(0.12, C.skin, { at: [0.14, -0.94, 0.84], size: [1.2, 0.6, 0.9] }))
  const clouds = [[-0.35, 0.35, 0.2], [-0.1, 0.42, 0.26], [0.2, 0.36, 0.2]].map(([x, y, r]) => ball(r, C.white, { at: [x, y, 0] }))
  const sky = group({}, ...clouds), pane = paint('#d9efe7', { flat: 1 }), moon = ball(0.24, C.glow, { at: [0.45, 0.45, 0.08], ink: false, mat: paint(C.glow, { glow: 1, flat: 1 }) }), day = new Spring(1, 1, 50, 12)
  const noon = new T.Color().setStyle('#d9efe7', T.LinearSRGBColorSpace), night = new T.Color().setStyle('#1d3f52', T.LinearSRGBColorSpace)
  const window_ = group({ at: [-1.35, 0.75, -1.1] }, box(1.9, 2.1, 0.06, C.mint, { mat: pane }, 0.04), sky, moon, box(2.05, 0.12, 0.2, C.white, { at: [0, -1.08, 0.05] }), box(0.07, 2.1, 0.1, C.white, { at: [0, 0, 0.12] }, 0.02), box(1.9, 0.07, 0.1, C.white, { at: [0, 0, 0.12] }, 0.02), box(0.1, 2.15, 0.14, C.white, { at: [-0.95, 0, 0.05] }), box(0.1, 2.15, 0.14, C.white, { at: [0.95, 0, 0.05] }), box(2.05, 0.1, 0.14, C.white, { at: [0, 1.06, 0.05] }))
  const pile = group({ at: [1.45, -0.98, 0.35] }, box(1.0, 0.17, 0.66, C.white, { at: [0, 0.09, 0], turn: [0, 0.1, 0] }, 0.03), box(0.94, 0.17, 0.62, C.orange, { at: [0.03, 0.27, 0], turn: [0, -0.14, 0] }, 0.03), box(0.86, 0.17, 0.6, C.black, { at: [-0.02, 0.45, 0], turn: [0, 0.2, 0] }, 0.03))
  const root = group({ at: [0.1, -0.12, 0] }, window_, body, hood({ at: [0, 0.1, 0.02] }), drum(0.15, 0.18, 0.3, C.skin, { at: [0, 0.14, 0.02] }), face.group, arms, hand, box(4.3, 0.12, 1.5, C.white, { at: [0, -1.08, 0.5] }, 0.04), pile)
  return { root, eye: [0, 0.55, 9], aim: [0, -0.02, 0], fov: 27, yaw: 0.55, springs: [sip, blind, day, face.bob],
    toys: [{ on: hand, poke: () => { sip.to = sip.to ? 0 : 1; setTimeout(() => (sip.to = 0), 1400) }, hover: (o) => o && sip.hit(1.6) }, { on: face.group, poke: () => face.bob.hit(3.2), hover: (o) => o && face.bob.hit(1.5) }, { on: window_, poke: () => { day.to = day.to ? 0 : 1; blind.hit(2) }, hover: (o) => o && blind.hit(1.5) }, { on: pile, poke: () => blind.hit(-5), hover: (o) => o && blind.hit(2.5) }],
    tick: (t, dt, l) => { const s = sip.step(dt); hand.position.set(-0.3 + s * 0.2, -0.62 + s * 0.82, 0.72); cup.rotation.x = -s * 0.5; const n = Math.max(0, Math.min(1, day.step(dt))); pane.uniforms.c.value.lerpColors(night, noon, n); moon.scale.setScalar(Math.max(0.001, 1 - n)); sky.scale.setScalar(Math.max(0.001, n)); sky.position.x = Math.sin(t * 0.25) * 0.35; pile.rotation.y = blind.step(dt) * 0.4; face.look(t, dt, l, [0, 0.02]) } }
}

// Python: a coiled snake that watches you.
export const snake = (): Built => {
  const pop = new Spring(0, 0, 120, 7)
  const coil = [[1.25, 0.34, -1.05], [0.98, 0.31, -0.5], [0.7, 0.28, 0]].map(([r, w, y], i) => solid(new T.TorusGeometry(r, w, 18, 48), i % 2 ? C.mint : C.orange, { at: [0, y, 0], turn: [Math.PI / 2, 0, 0] }))
  const face = group({ at: [0, 1.25, 0.42] }, ball(0.46, C.orange, { size: [1, 0.78, 1.25] }), ...[-1, 1].flatMap((s) => [ball(0.15, C.white, { at: [s * 0.24, 0.27, 0.28] }), ball(0.07, C.ink, { at: [s * 0.26, 0.29, 0.4], ink: false })]))
  const tongue = group({ at: [0, -0.06, 0.55] }, tube([[0, 0, 0], [0, 0, 0.3]], 0.022, C.deep), tube([[0, 0, 0.3], [0.08, 0.02, 0.42]], 0.018, C.deep), tube([[0, 0, 0.3], [-0.08, 0.02, 0.42]], 0.018, C.deep)); face.add(tongue)
  const neck = tube([[0.5, 0.05, 0], [0.2, 0.45, 0.25], [-0.12, 0.75, 0.05], [0, 1.2, 0.3]], 0.25, C.orange)
  const root = group({ at: [0, -0.1, 0] }, shadow(1.9, 1.7, { at: [0, -1.4, 0] }), ...coil, neck, face)
  return { root, eye: [0, 1.5, 9], aim: [0, 0, 0], fov: 26, yaw: 0.6, springs: [pop], toys: [{ on: root, poke: () => pop.hit(4), hover: (o) => o && pop.hit(1.8) }],
    tick: (t, dt, l) => { const p = pop.step(dt); coil.forEach((c, i) => (c.rotation.z = t * (i % 2 ? -0.25 : 0.25) + p, c.scale.setScalar(1 + p * 0.12 * (i + 1)))); face.rotation.set(l.y * 0.35, l.x * 0.7, wave(t, 1.4, 0.06)); face.position.y = 1.25 + p * 0.25; tongue.scale.z = Math.sin(t * 5) > 0.55 ? 1 : 0.05 } }
}

// Fundamentals: a processor in layers.
export const chip = (): Built => {
  const s = [0, 1, 2, 3].map(() => new Spring(0, 0, 110, 9)), pins = group({})
  for (let i = -3; i <= 3; i++) for (const [x, z, r] of [[i * 0.34, 1.4, 0], [i * 0.34, -1.4, 0], [1.4, i * 0.34, 1.57], [-1.4, i * 0.34, 1.57]]) pins.add(box(0.13, 0.09, 0.5, C.orange, { at: [x, 0, z], turn: [0, r, 0] }, 0.03))
  const L = [group({}, box(2.7, 0.24, 2.7, C.black, {}, 0.07), pins), group({}, box(2.1, 0.2, 2.1, C.mint, {}, 0.05)), group({}, box(1.55, 0.2, 1.55, C.white, {}, 0.05)), group({}, box(0.95, 0.24, 0.95, C.orange, {}, 0.05))]
  for (let x = 0; x < 4; x++) for (let z = 0; z < 4; z++) L[1].add(box(0.3, 0.07, 0.3, C.white, { at: [-0.72 + x * 0.48, 0.12, -0.72 + z * 0.48], ink: false }, 0.02))
  for (let i = 0; i < 4; i++) L[2].add(box(1.2, 0.05, 0.12, C.mint, { at: [0, 0.11, -0.5 + i * 0.33], ink: false }, 0.02))
  const root = group({ turn: [0.12, 0.7, 0] }, shadow(1.85, 1.85, { at: [0, -1.2, 0] }), ...L), open = new Spring(0.55, 0.55, 80, 10)
  return { root, eye: [0, 5, 8.6], aim: [0, -0.1, 0], fov: 27, yaw: 0.8, pitch: 0.5, springs: [...s, open], toys: L.map((g, i) => ({ on: g, poke: () => { open.to = open.to > 0.4 ? 0.12 : 0.62; s[i].hit(3) }, hover: (o: boolean) => o && s[i].hit(1.3) })),
    tick: (t, dt) => { const o = open.step(dt); L.forEach((g, i) => (g.position.y = -0.95 + i * (0.24 + o) + s[i].step(dt) * 0.4 + wave(t + i * 0.5, 1.2, 0.03))) } }
}

// Parul University: cap, books, tassel.
export const cap = (): Built => {
  const toss = new Spring(0, 0, 26, 3), tas = new Spring(0, 0, 40, 1.8)
  const hat = mortar(), tassel = hat.children.at(-1)!
  const books = [[2.3, C.orange, 0.12], [2.1, C.white, -0.16], [1.9, C.mint, 0.1]].map(([w, c, r], i) => group({ at: [0, -1.18 + i * 0.33, 0], turn: [0, r as number, 0] }, box(w as number, 0.31, 1.5, c as string, {}, 0.05), box((w as number) - 0.06, 0.2, 0.06, C.paper, { at: [0.03, 0, 0.74], ink: false }, 0.02)))
  const root = group({ turn: [0, 0.5, 0] }, floor(2, 1.4), ...books, hat)
  return { root, eye: [0, 2.4, 9], aim: [0, -0.1, 0], fov: 26, yaw: 0.7, springs: [toss, tas], toys: [{ on: hat, poke: () => { toss.hit(7); tas.hit(5) }, hover: (o) => { if (o) { tas.hit(2.4); toss.hit(2.2) } } }, ...books.map((b) => ({ on: b, poke: () => { b.rotation.y += 0.5; tas.hit(2) }, hover: (o: boolean) => { b.rotation.y += o ? 0.18 : -0.18 } }))],
    tick: (t, dt) => { const y = toss.step(dt); hat.position.y = 0 + Math.max(y, -0.06) + 0.02; hat.rotation.set(0.05, y * 2.2, y * 0.22); tassel.rotation.z = tas.step(dt) * 0.35 + wave(t, 1.5, 0.05) } }
}

// SDE: a laptop that opens and shuts.
export const laptop = (el: HTMLElement): Built => {
  const lid = new Spring(-0.28, -0.28, 70, 9), keys = group({})
  for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) keys.add(box(0.2, 0.05, 0.16, r === 1 && k === 10 ? C.orange : C.black, { at: [-1.2 + k * 0.24, 0.08, -0.42 + r * 0.22], ink: false }, 0.02))
  const cover = group({ at: [0, 0.06, -0.92] }, box(3.1, 2.05, 0.09, C.white, { at: [0, 1.02, 0] }, 0.07), el.dataset.pic ? screen(2.9, 1.83, el.dataset.pic, { at: [0, 1.03, 0.052] }) : group({ at: [-1.2, 1.7, 0.055] }, ...[[0.5, 0], [1.1, 0.25], [0.8, 0.25], [1.4, 0.5], [0.6, 0.5], [0.9, 0.25], [0.3, 0]].map(([w, x], i) => box(w, 0.09, 0.02, [C.orange, C.black, C.mint][i % 3], { at: [x + w / 2, -i * 0.21, 0], ink: false }, 0.01))))
  const lines = el.dataset.pic ? [] : cover.children.at(-1)!.children, down: number[] = [], WIDTH = 7; let typed = -1
  const type = (k: string, fx: import('../fx').Fx) => {
    if (lid.to > 0.5) lid.to = -0.28
    const i = (k.toLowerCase().charCodeAt(0) * 7) % keys.children.length; down[i] = 1; note((i * 3) % 12, 0.09)
    if (!lines.length) return
    typed = typed < 0 ? 1 : typed + 1
    if (typed < lines.length * WIDTH) return
    typed = -1; fx.burst(cover.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 1.4, 0.5)), 40, undefined, 1.3); note(12, 0.6)
    return 'Shipped! Straight to production, too.'
  }
  const root = group({ at: [0, -0.75, 0], turn: [0, -0.35, 0] }, shadow(2.1, 1.4, { at: [0, -0.1, 0] }), box(3.1, 0.12, 1.95, C.white, {}, 0.05), keys, box(0.8, 0.02, 0.4, C.mint, { at: [0, 0.065, 0.66], ink: false }, 0.02), cover)
  return { root, eye: [0, 2.1, 9], aim: [0, 0.05, 0], fov: 26, yaw: 0.8, springs: [lid], hint: 'Type something, or tap the keys', key: type, toys: [{ on: cover, poke: () => { lid.to = lid.to < 0.5 ? 1.5 : -0.28 }, hover: (o) => o && lid.hit(1.6) }, { on: keys, poke: (fx) => void type(String.fromCharCode(97 + Math.random() * 26), fx), hover: (o) => o && lid.hit(1) }],
    tick: (_t, dt) => {
      cover.rotation.x = lid.step(dt); keys.children.forEach((k, i) => { down[i] = Math.max(0, (down[i] ?? 0) - dt * 7); k.position.y = 0.08 - down[i] * 0.045 })
      lines.forEach((l, i) => { const p = typed < 0 ? 1 : Math.max(0.001, Math.min(1, typed / WIDTH - i)); l.scale.x = p; l.userData.x ??= l.position.x; l.userData.w ??= (l as T.Mesh<T.BoxGeometry>).geometry.parameters.width; l.position.x = l.userData.x - (l.userData.w * (1 - p)) / 2 })
    } }
}

export const trophy = (): Built => {
  const hop = new Spring(0, 0, 130, 7), bits = Array.from({ length: 14 }, (_, i) => box(0.12, 0.12, 0.03, [C.orange, C.mint, C.white][i % 3], { at: [Math.cos(i * 2.4) * (1.1 + (i % 4) * 0.28), 0.2 + (i % 5) * 0.42, Math.sin(i * 2.4) * 0.8], turn: [i, i * 2, i] }, 0.02))
  const cup = group({}, spin([[0, -0.25], [0.2, -0.22], [0.5, 0.05], [0.8, 0.6], [0.88, 1.2], [0.8, 1.22], [0.7, 0.65], [0, 0.2]], C.orange), ...[-1, 1].map((s) => ring(0.36, 0.075, C.orange, { at: [s * 0.88, 0.72, 0], turn: [0, 0, s > 0 ? -1.57 : 1.57] }, Math.PI)), drum(0.12, 0.17, 0.4, C.orange, { at: [0, -0.42, 0] }), slab([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const r = i % 2 ? 0.13 : 0.3, a = (i * Math.PI) / 5 + Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r] }), 0.08, C.white, { at: [0, 0.72, 0.84] }))
  const root = group({ at: [0, -0.15, 0] }, floor(1.5, 0.9), cup, box(1.15, 0.3, 0.85, C.black, { at: [0, -0.76, 0] }), box(1.55, 0.38, 1.1, C.mint, { at: [0, -1.12, 0] }), ...bits)
  return { root, eye: [0, 0.9, 9], fov: 26, yaw: 0.9, springs: [hop], toys: [{ on: root, poke: (fx) => { hop.hit(6); fx.burst(new T.Vector3(0, 1.2, 0.6), 40, undefined, 1.5) }, hover: (o) => o && hop.hit(2.6) }],
    tick: (t, dt) => { const h = hop.step(dt); cup.position.y = Math.abs(h) * 0.5; cup.rotation.y = h * 3; bits.forEach((b, i) => { b.rotation.x += dt * (0.6 + i * 0.1); b.position.y = 0.2 + (i % 5) * 0.42 + Math.sin(t * 0.9 + i) * 0.12 + Math.abs(h) * 0.7 }) } }
}

// AI search: a robot with an answer.
export const robot = (): Built => {
  const nod = new Spring(0, 0, 130, 6), say = new Spring(1, 1, 150, 8), moods: [number, number, number, string][] = [[1, 1, 0, C.glow], [1.25, 0.3, 0, C.mint], [0.7, 1.35, 0, C.orange], [1.3, 0.4, 0.5, C.deep], [1.45, 1.45, 0, C.glow]]; let mood = 0
  const pupils = [-1, 1].map((s) => ball(0.13, C.glow, { at: [s * 0.32, 0.03, 0.56], mat: paint(C.glow, { glow: 1, flat: 1 }), ink: false }))
  const top = group({ at: [0, 0.35, 0] }, box(1.65, 1.2, 1.05, C.white, {}, 0.2), box(1.3, 0.72, 0.1, C.black, { at: [0, 0.02, 0.5] }, 0.05), ...pupils, tube([[0, 0.6, 0], [0, 0.95, 0]], 0.035, C.ink), ball(0.13, C.orange, { at: [0, 1.02, 0] }), ...[-1, 1].map((s) => drum(0.2, 0.2, 0.16, C.orange, { at: [s * 0.88, 0, 0], turn: [0, 0, 1.57] })))
  const arms = [-1, 1].map((s) => group({ at: [s * 0.62, -0.55, 0] }, tube([[0, 0, 0], [s * 0.35, -0.22, 0.12], [s * 0.42, -0.55, 0.3]], 0.1, C.black), ball(0.16, C.orange, { at: [s * 0.42, -0.6, 0.32] })))
  const star = slab(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.14 : 0.32, a = (i * Math.PI) / 5 + Math.PI / 2; return [Math.cos(a) * r, Math.sin(a) * r] as [number, number] }), 0.1, C.orange, { at: [0, 0, 0.2] })
  const bubble = group({ at: [1.5, 1.35, 0.1] }, box(1.35, 0.95, 0.2, C.white, {}, 0.09), solid(new T.ConeGeometry(0.17, 0.42, 4), C.white, { at: [-0.45, -0.58, 0], turn: [0, 0, 2.7] }), star)
  const root = group({ at: [-0.3, -0.05, 0] }, floor(1.4, 0.8), top, box(1.05, 0.95, 0.75, C.orange, { at: [0, -0.8, 0] }, 0.2), ...arms, bubble)
  return { root, eye: [0, 0.6, 9.4], aim: [0.12, 0.12, 0], fov: 27, yaw: 0.7, springs: [nod, say], toys: [{ on: bubble, poke: () => say.hit(5), hover: (o) => o && say.hit(2.4) }, { on: root, poke: () => { nod.hit(4); mood = (mood + 1) % moods.length; pupils.forEach((p) => (p.material as T.ShaderMaterial).uniforms.c.value.setStyle(moods[mood][3], T.LinearSRGBColorSpace)) }, hover: (o) => o && nod.hit(2) }],
    tick: (t, dt, l) => { const [mx, my, tilt] = moods[mood], blink = Math.sin(t * 1.1) > 0.985 ? 0.1 : 1; pupils.forEach((p, i) => { p.scale.x += (mx - p.scale.x) * 0.2; p.scale.y += (my * blink - p.scale.y) * 0.35; p.rotation.z = (i ? 1 : -1) * tilt }); top.rotation.set(l.y * 0.25, l.x * 0.6, nod.step(dt) * 0.5); top.position.y = 0.35 + wave(t, 1.8, 0.03); arms[0].rotation.z = wave(t, 1.8, 0.12); arms[1].rotation.z = 0.3 + nod.x + wave(t, 2.2, 0.15); bubble.scale.setScalar(say.step(dt)); star.rotation.z = wave(t, 1.4, 0.3) } }
}

export const mail = (): Built => {
  const flap = new Spring(0, 0, 80, 8), hop = new Spring(0, 0, 140, 7)
  const top = group({ at: [0, 0.75, 0.07] }, slab([[-1.35, 0], [1.35, 0], [0, -0.98]], 0.06, C.orange))
  const sheet = box(2.2, 1.35, 0.05, C.paper, { at: [0, -0.02, 0] }, 0.02); for (let i = 0; i < 3; i++) sheet.add(box(1.5 - i * 0.3, 0.07, 0.02, C.mint, { at: [-0.15 - i * 0.12, 0.4 - i * 0.24, 0.035], ink: false }, 0.01))
  const env = group({}, box(2.75, 1.65, 0.06, C.white, { at: [0, 0, -0.07] }, 0.04), sheet, slab([[-1.35, -0.8], [1.35, -0.8], [1.35, 0.7], [0, -0.25], [-1.35, 0.7]], 0.06, C.white, { at: [0, 0, 0.06] }), top)
  // Opening the envelope sends a paper plane once around it.
  const wing = (s: number) => slab([[0, 0.55], [s * 0.42, -0.4], [0, -0.28]], 0.02, C.paper, { turn: [0, s * 0.35, 0] }), plane = group({}, wing(-1), wing(1)); plane.visible = false; let air = 2
  const root = group({ turn: [0, 0, 0.06] }, floor(1.7, 0.7), env, plane)
  return { root, eye: [0, 0.5, 8.6], fov: 26, yaw: 0.9, springs: [flap, hop], toys: [{ on: root, poke: () => { flap.to = flap.to ? 0 : 1; hop.hit(2); if (flap.to) air = 0 }, hover: (o) => { if (flap.to < 0.9) flap.to = o ? 0.4 : 0 } }],
    tick: (t, dt) => { const f = flap.step(dt); top.rotation.x = -f * 2.9; sheet.position.y = -0.02 + f * 0.85; env.position.y = wave(t, 1.4, 0.05) + hop.step(dt) * 0.3 - f * 0.25
      air = Math.min(2, air + dt * 0.55); plane.visible = air < 1
      if (air < 1) { const a = air * Math.PI * 2, px = plane.position.x, py = plane.position.y; plane.position.set(Math.sin(a) * 1.75, 0.6 + Math.sin(a * 2) * 0.5 + air * 1.4, Math.cos(a) * 1.3); plane.rotation.set(-0.5, 0, Math.atan2(px - plane.position.x, plane.position.y - py)); plane.scale.setScalar(Math.min(1, air * 6, (1 - air) * 5)) } } }
}

export const rocket = (): Built => {
  const fly = new Spring(0, 0, 22, 3.4), ship = craft(), flame = ship.children.at(-1)!
  const puffs = [[-0.7, 0.3], [-0.25, 0.4], [0.3, 0.42], [0.75, 0.3]].map(([x, r], i) => ball(r, C.white, { at: [x, -1.45, (i % 2) * 0.3] }))
  const root = group({ at: [0, 0.12, 0] }, ...puffs, group({ turn: [0, 0, -0.16] }, ship))
  return { root, eye: [0, 0.4, 9.6], aim: [0, 0, 0], fov: 26, yaw: 0.9, springs: [fly], toys: [{ on: root, poke: () => fly.hit(9), hover: (o) => o && fly.hit(3.2) }],
    tick: (t, dt) => { const f = fly.step(dt); ship.position.y = wave(t, 1.6, 0.06) + f; ship.rotation.y = t * 0.3 + f; flame.scale.set(1, 0.8 + Math.sin(t * 21) * 0.18 + Math.abs(f), 1); puffs.forEach((p, i) => p.scale.setScalar(1 + wave(t + i, 1.5, 0.08) + Math.abs(f) * 0.35)) } }
}

export const pencil = (): Built => {
  const s = new Spring(0, 0, 100, 5), pages = group({}, box(2.3, 0.14, 1.75, C.white, { at: [0, -1.0, 0] }, 0.03), box(2.42, 0.08, 1.85, C.orange, { at: [0, -1.12, 0] }, 0.03))
  for (let i = 0; i < 5; i++) pages.add(box(1.6 - (i % 2) * 0.4, 0.01, 0.05, C.mint, { at: [-0.1 - (i % 2) * 0.2, -0.925, -0.55 + i * 0.26], ink: false }, 0.004))
  const pen = group({}, spin([[0, -0.92], [0.06, -0.8], [0.2, -0.45], [0.2, -0.44]], '#e2a578'), solid(new T.ConeGeometry(0.075, 0.2, 16), C.ink, { at: [0, -0.86, 0], turn: [Math.PI, 0, 0], ink: false }), drum(0.2, 0.2, 1.75, C.orange, { at: [0, 0.42, 0] }), drum(0.21, 0.21, 0.18, C.white, { at: [0, 1.36, 0] }), drum(0.18, 0.2, 0.26, C.deep, { at: [0, 1.56, 0] }))
  // Move over the page and the pencil follows, leaving a line. Click to turn to a clean page.
  const MAX = 700, ink = new T.InstancedMesh(new T.CircleGeometry(0.028, 8).rotateX(-Math.PI / 2), paint(C.ink, { flat: 1 }), MAX), m = new T.Matrix4(), TOP = -0.918; let dots = 0, was: T.Vector3 | null = null
  ink.count = 0; ink.frustumCulled = false; ink.raycast = () => {}; pages.add(ink)
  const hold = group({ at: [0.1, 0.02, 0.1], turn: [0.35, 0, -0.5] }, pen), rest = hold.position.clone(), goal = rest.clone(), tip = new T.Vector3(0, -0.96, 0).applyEuler(hold.rotation)
  const root = group({ turn: [0.1, 0.35, 0] }, floor(1.8, 1.3), pages, hold)
  return { root, eye: [0, 2, 9], aim: [0, -0.05, 0], fov: 26, yaw: 0.8, springs: [s], hint: 'Draw on the page. Click for a clean one.', toys: [{ on: root, poke: () => { s.hit(6); ink.count = dots = 0; was = null }, hover: (o) => o && s.hit(1) }],
    tick: (t, dt, _l, touch) => {
      const x = s.step(dt); pages.position.y = TOP; const p = touch(pages); pages.position.y = 0
      const on = p && Math.abs(p.x) < 1.08 && Math.abs(p.z) < 0.8
      if (on) {
        const n = was ? Math.min(40, Math.ceil(Math.hypot(p.x - was.x, p.z - was.z) / 0.03)) : 1
        for (let i = 1; i <= n; i++) { const q = was ? was.clone().lerp(p, i / n) : p; ink.setMatrixAt(dots++ % MAX, m.makeTranslation(q.x, TOP, q.z)) }
        if (n) { ink.count = Math.min(dots, MAX); ink.instanceMatrix.needsUpdate = true }
        was = p.clone(); goal.set(p.x, TOP + 0.02, p.z).sub(tip)
      } else { was = null; goal.copy(rest) }
      hold.position.lerp(goal, on ? Math.min(1, dt * 30) : Math.min(1, dt * 5))
      const idle = on ? 0 : 1; pen.position.set(Math.sin(t * 2.2) * 0.12 * idle, Math.abs(x) * 0.6 * idle, 0); pen.rotation.set(0, x * 4, Math.sin(t * 2.2) * 0.06 * idle)
    } }
}

export const briefcase = (): Built => {
  const s = new Spring(0, 0, 80, 7), lid = group({ at: [0, 0.35, -0.42] }, box(2.6, 0.55, 0.86, C.orange, { at: [0, 0.27, 0.42] }, 0.12), ring(0.36, 0.07, C.black, { at: [0, 0.55, 0.42] }, Math.PI), box(0.3, 0.3, 0.1, C.white, { at: [0, 0.02, 0.88] }))
  const papers = group({}, ...[0, 1, 2].map((i) => box(0.72, 1, 0.04, i === 1 ? C.mint : C.paper, { at: [-0.7 + i * 0.7, 0, 0.05 * i], turn: [0, 0, (1 - i) * 0.14] }, 0.02)))
  const root = group({ turn: [0, -0.35, 0] }, floor(1.8, 0.9), papers, box(2.6, 1.5, 0.86, C.orange, { at: [0, -0.42, 0] }, 0.14), lid)
  return { root, eye: [0, 1.4, 9], fov: 25, yaw: 0.9, springs: [s], toys: [{ on: root, poke: (fx) => { s.to = s.to ? 0 : 1; if (s.to) fx.burst(new T.Vector3(0, 0.5, 0.2), 18, [C.paper, C.mint, C.white], 1.3, 2.6) }, hover: (o) => { if (s.to < 0.9) s.to = o ? 0.22 : 0 } }], tick: (_t, dt) => { const x = s.step(dt); lid.rotation.x = -x * 1.3; papers.position.y = -0.4 + x * 0.95 } }
}

// Growth: bars you can push down. data-bars holds the numbers.
export const bars = (el: HTMLElement): Built => {
  const v = (el.dataset.bars ?? '30,45,60,100').split(',').map(Number), n = v.length, w = 6.6 / n, max = Math.max(...v), root = group({ at: [0, -1.25, 0], turn: [0, -0.32, 0] })
  const all = v.map((h, i) => { const s = new Spring(0, 1, 60, 9), g = group({ at: [(i - (n - 1) / 2) * w, 0, 0] }, box(w * 0.7, (h / max) * 2.6 + 0.06, 0.62, i === n - 1 ? C.orange : i % 2 ? C.mint : C.white, { at: [0, (h / max) * 1.3 + 0.03, 0] }, 0.04)); return { s, g } })
  root.add(shadow(3.9, 1.1, { at: [0, -0.15, 0] }), box(7, 0.12, 1.2, C.black, { at: [0, -0.07, 0] }), ...all.map((b) => b.g))
  let born = -1
  return { root, eye: [0, 1.7, 9.6], aim: [0, 0.02, 0], fov: 26, yaw: 0.45, springs: all.map((b) => b.s), toys: all.map((b) => ({ on: b.g, poke: () => b.s.hit(-9), hover: (o: boolean) => { if (o) { b.s.hit(2.2); note(all.indexOf(b)) } } })), hint: 'Run across the bars',
    tick: (t, dt) => { if (born < 0) born = t; all.forEach((b, i) => { b.s.to = !t || t - born > i * 0.05 ? 1 : 0; b.g.scale.y = Math.max(0.02, b.s.step(dt)) }) } }
}
