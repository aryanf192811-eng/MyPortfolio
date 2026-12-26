// Seven short films, one for each story page. Scrolling moves `u` from 0 to the number of captions: one unit for each caption in data/films.ts.
// Everything is worked out from `u`, so a film runs backwards as well as forwards.
import { ball, box, drum, group, paint, ring, slab, solid, spin, tube, C, T, Spring, type Built, type Opt } from '../kit'

type V = [number, number, number]
type World = { root: T.Group; cuts: [V, V][]; act: (u: number, t: number) => void } // cuts: where the camera stands and looks, one for each caption
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const at = (u: number, a: number, b: number) => { const k = clamp((u - a) / (b - a)); return k * k * (3 - 2 * k) }
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const pop = (o: T.Object3D, k: number) => { o.visible = k > 0.002; o.scale.setScalar(Math.max(0.002, k + Math.sin(k * Math.PI) * 0.18)) }
const drop = (k: number) => (k < 0.7 ? 1 - (k / 0.7) ** 2 : 0.1 * Math.sin(((k - 0.7) / 0.3) * Math.PI)) // falls, then one small bounce
const RED = '#c93a26'

const film = (make: () => World) => (el: HTMLElement): Built => {
  const { root, cuts, act } = make(), n = cuts.length, s = new Spring(0, 0, 60, 15.5), sec = el.closest<HTMLElement>('.film')!, eye = new T.Vector3(), aim = new T.Vector3(), to = new T.Vector3()
  let begun = false
  return {
    root, eye: cuts[0][0], aim: cuts[0][1], yaw: 0.3, pitch: 0.16, springs: [s], toys: [{ on: root, poke: () => {} }],
    tick: (t, dt) => {
      const r = sec.getBoundingClientRect(); s.to = sec.classList.contains('on') ? clamp(-r.top / (r.height - innerHeight)) * n : n - 0.04
      if (!begun) { begun = true; s.x = s.to }
      act(s.step(dt), t)
    },
    // The camera rests on each beat and travels between them. On a phone it steps back, and the words take the bottom.
    shoot: (cam, w, h) => {
      const c = Math.max(0, Math.min(n - 1, s.x - 0.5)), i = Math.min(n - 2, Math.floor(c)), k = at(c - i, 0.2, 0.8), wide = w > 820, back = wide ? 1.12 * Math.max(1, 1.6 / (w / h)) : Math.max(1, 1.14 / (w / h))
      eye.set(...cuts[i][0]).lerp(to.set(...cuts[i + 1][0]), k); aim.set(...cuts[i][1]).lerp(to.set(...cuts[i + 1][1]), k)
      cam.position.copy(eye).sub(aim).multiplyScalar(back).add(aim); cam.lookAt(aim)
      cam.setViewOffset(w, h, wide ? -0.19 * w : 0, wide ? 0 : 0.17 * h, w, h)
    },
  }
}

// Props
const land = (c: string, w: number, d: number, o?: Opt) => solid(new T.CylinderGeometry(1, 1, 0.12, 56).scale(w, 1, d), c, { at: [0, -0.06, 0], ...o })
const pawn = (c: string, o?: Opt) => group(o, spin([[0, 0], [0.3, 0.01], [0.33, 0.12], [0.24, 0.5], [0.13, 0.78], [0, 0.82]], c), ball(0.22, C.skin, { at: [0, 1, 0] }), solid(new T.SphereGeometry(0.235, 20, 12, 0, Math.PI * 2, 0, 1.35), C.hair, { at: [0, 1.03, -0.02], turn: [-0.35, 0, 0] }), ...[-1, 1].map((x) => ball(0.026, C.ink, { at: [x * 0.08, 1, 0.2], ink: false })))
// A board with words on it. Lines split at \n, columns at |.
const sign = (text: string, w: number, h: number, o?: Opt, bg: string = C.white, fg: string = C.ink) => {
  const c = document.createElement('canvas'), x = c.getContext('2d')!, tex = new T.CanvasTexture(c); c.width = 640; c.height = Math.round((640 * h) / w)
  tex.colorSpace = T.NoColorSpace; tex.anisotropy = 8
  let now = ''
  const set = (s: string, b = bg, f = fg, like = s) => { // like: size the letters for this text instead
    if (now === s + b + f) return
    now = s + b + f; x.fillStyle = b; x.fillRect(0, 0, c.width, c.height); x.fillStyle = f; x.textAlign = 'center'; x.textBaseline = 'middle'
    const lines = s.split('\n'), font = (p: number) => { x.font = `800 ${p}px Gabarito, Arial, sans-serif` }
    let px = Math.min(c.height / like.split('\n').length / 1.22, 440); font(px)
    const wide = Math.max(...like.split('\n').map((l) => { const p = l.split('|'); return p.length * 1.04 * Math.max(...p.map((q) => x.measureText(q).width)) })); if (wide > 580) font((px *= 580 / wide))
    lines.forEach((l, i) => l.split('|').forEach((p, k, all) => x.fillText(p, (c.width * (k + 0.5)) / all.length, c.height / 2 + (i - (lines.length - 1) / 2) * px * 1.1 + px * 0.04)))
    tex.needsUpdate = true
  }
  set(text)
  return Object.assign(group(o, box(w + 0.12, h + 0.12, 0.1, C.black, {}, 0.05), new T.Mesh(new T.PlaneGeometry(w, h).translate(0, 0, 0.056), paint('#fff', { pic: tex, glow: 1 }))), { set })
}
const own = (c: string) => paint(c, { glow: 1 }) // a paint of its own, so it can change colour
const dye = (m: T.ShaderMaterial, c: string) => m.uniforms.c.value.setStyle(c, T.LinearSRGBColorSpace)
const rack = (o?: Opt) => {
  const lamps = Array.from({ length: 9 }, () => own(C.leaf))
  const g = group(o, box(1.1, 1.75, 0.8, C.black, { at: [0, 0.88, 0] }, 0.07), ...[0, 1, 2].map((i) => group({ at: [0, 0.4 + i * 0.49, 0.4] }, box(0.92, 0.39, 0.12, i === 1 ? C.orange : C.white), ...[0, 1, 2].map((k) => ball(0.045, C.leaf, { at: [-0.32 + k * 0.13, 0, 0.08], mat: lamps[i * 3 + k], ink: false })))))
  return Object.assign(g, { blink: (t: number, busy: number) => lamps.forEach((m, i) => dye(m, busy > 0.05 && Math.sin(t * (5 + i * 1.3)) > 0 ? C.glow : C.leaf)) })
}
const truck = (o?: Opt) => {
  const load = group({ at: [-0.42, 0.62, 0] }), wheels = [[-0.95, 0.5], [-0.95, -0.5], [0.95, 0.5], [0.95, -0.5]].map(([x, z]) => group({ at: [x, 0.28, z] }, drum(0.28, 0.28, 0.2, C.black, { turn: [Math.PI / 2, 0, 0] }), box(0.3, 0.07, 0.24, C.white, { ink: false })))
  const top = group({}, box(2.75, 0.16, 1.05, C.black, { at: [0, 0.5, 0] }), box(1.8, 0.1, 1.12, C.white, { at: [-0.42, 0.6, 0] }), box(0.82, 0.98, 1.06, C.orange, { at: [0.95, 1.04, 0] }, 0.12), box(0.3, 0.4, 0.88, C.mint, { at: [1.26, 1.2, 0] }), box(0.4, 0.36, 1.1, C.mint, { at: [0.98, 1.22, 0] }), ball(0.09, C.glow, { at: [1.4, 0.72, 0.34] }), ball(0.09, C.glow, { at: [1.4, 0.72, -0.34] }), load)
  return Object.assign(group(o, top, ...wheels), { load, top, roll: (x: number) => wheels.forEach((w) => (w.rotation.z = -x / 0.28)) })
}
const crate = (c: string, s: number, o?: Opt) => group(o, box(s, s, s, c, {}, 0.04), box(s * 1.02, s * 0.14, s * 1.02, C.deep, { ink: false }, 0.02))
const path = (pts: V[], closed = false) => new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)), closed)

// 1. Aaraksha: a trip is planned and checked, then a text message crosses the mountains.
const aaraksha = film(() => {
  const peak = (x: number, z: number, r: number, h: number, c: string) => group({ at: [x, -0.1, z] }, solid(new T.ConeGeometry(r, h, 7), c, { at: [0, h / 2, 0] }), solid(new T.ConeGeometry(r * 0.38, h * 0.38, 7), C.white, { at: [0, h * 0.82, 0], ink: false }))
  const hiker = group({ at: [-3, 0.78, 0.4] }, pawn(C.orange), box(0.36, 0.5, 0.26, C.leaf, { at: [0, 0.48, -0.3] }))
  const bars = [0, 1, 2, 3].map((i) => box(0.12, 0.14 + i * 0.12, 0.08, C.mint, { at: [-3.27 + i * 0.18, 2.35 + i * 0.06, 0.4] }, 0.02))
  const none = sign('No service', 1.25, 0.34, { at: [-3, 3.02, 0.4] }, C.ink, C.white)
  const sos = sign('SOS', 0.74, 0.74, { at: [0, 0.12, 0.08] }, C.orange, C.white), phone = group({ at: [-1.75, 0, 1], turn: [0, -0.25, 0] }, box(1, 1.75, 0.14, C.black, {}, 0.1), box(0.86, 1.52, 0.1, C.paper, { at: [0, 0, 0.04], ink: false }), sos)
  const waves = [0, 1, 2].map(() => ring(1, 0.025, C.orange, { ink: false }))
  const mail = group({}, box(0.72, 0.48, 0.08, C.white), slab([[-0.33, 0.21], [0.33, 0.21], [0, -0.04]], 0.03, C.orange, { at: [0, 0, 0.05] }))
  const way = path([[-1.7, 1.45, 1.3], [-0.7, 3.2, 0.5], [1.2, 3.4, 0.1], [2.2, 2.2, 0.4], [2.7, 1.2, 0.7]]), dots = Array.from({ length: 16 }, (_, i) => { const p = way.getPoint((i + 0.5) / 16); return ball(0.05, C.glow, { at: [p.x, p.y, p.z], ink: false, mat: own(C.glow) }) })
  const tower = rack({ at: [2.7, 0, 0] }), halo = [0, 1].map(() => ring(1, 0.03, C.glow, { at: [-3, 0.85, 0.4], turn: [Math.PI / 2, 0, 0], ink: false }))
  const screens = ['You', 'Family', 'Rescuer', 'Control\nroom'].map((n, i) => sign(n, 1.12, 0.72, { turn: [0, 0.18 - i * 0.12, 0] }, i === 2 ? C.orange : C.white))
  const help = group({}, pawn(C.mint), tube([[0.32, 0.2, 0], [0.32, 1.6, 0]], 0.025, C.black), slab([[0, 0], [0.5, -0.16], [0, -0.34]], 0.03, C.orange, { at: [0.33, 1.6, 0] }))
  const snow = Array.from({ length: 40 }, (_, i) => ball(0.022, C.white, { at: [((i * 2.39) % 11) - 5.5, (i * 0.77) % 5, ((i * 1.7) % 4) - 1.5], ink: false }))
  // The first two beats: a route from one sentence, and the people on it
  const spots: V[] = [[-1.7, 0, 1.25], [0.45, 0, 0.35], [2.55, 0, 1.2]], trip = path([spots[0], [-0.7, 0, 0.45], spots[1], [1.5, 0, 0.95], spots[2]])
  const wish = sign('', 3.7, 0.86, { at: [0.35, 3.55, -0.4] }, C.white), bill = sign('₹14,458  |  Safety 86', 3.1, 0.5, { at: [0.35, 2.78, -0.3] }, C.orange), typed = '“4 days in Meghalaya,\nunder 15000”'
  const pins = spots.map((p) => group({ at: p }, solid(new T.ConeGeometry(0.17, 0.5, 20), C.orange, { at: [0, 0.27, 0], turn: [Math.PI, 0, 0] }), ball(0.23, C.orange, { at: [0, 0.62, 0] }), ball(0.09, C.white, { at: [0, 0.65, 0.19], ink: false })))
  const steps = Array.from({ length: 22 }, (_, i) => { const p = trip.getPoint((i + 0.5) / 22); return ball(0.055, C.glow, { at: [p.x, 0.05, p.z], ink: false }) }), towns = ['Guwahati', 'Shillong', 'Cherrapunji'].map((n, i) => sign(n, 1.25, 0.32, { at: [spots[i][0], 1.22, spots[i][2]] }))
  const cabin = (c: string) => [box(1.05, 0.75, 0.8, C.paper, { at: [0, 0.38, 0] }), slab([[-0.72, 0], [0.72, 0], [0, 0.5]], 0.95, c, { at: [0, 0.76, 0] }), box(0.24, 0.42, 0.05, C.black, { at: [0, 0.21, 0.41], ink: false })]
  const folk = [group({ at: spots[0] }, pawn(C.leaf), box(0.05, 1.25, 0.05, C.deep, { at: [0.42, 0.62, 0.1] })), group({ at: spots[1] }, ...cabin(C.orange)), group({ at: spots[2] }, ...cabin(C.string))], tags = [['Guide ✓', 1.5], ['Homestay ✓', 1.72], ['Not checked', 1.72]].map(([n, y], i) => sign(n as string, 1.35, 0.36, { at: [spots[i][0], y as number, spots[i][2]] }, i < 2 ? C.mint : C.white))
  const root = group({ at: [0, -0.6, 0] }, land('#1d5049', 6.6, 3), wish, bill, ...pins, ...steps, ...towns, ...folk, ...tags, peak(-4.9, -2.5, 2, 3.2, '#2f6963'), peak(-2.4, -3.3, 2.4, 4.5, '#3b7a71'), peak(0.2, -2.7, 2, 3.7, '#2f6963'), peak(2.6, -3.5, 2.3, 4.2, '#3b7a71'), peak(5, -2.6, 1.8, 3, '#2f6963'),
    solid(new T.DodecahedronGeometry(0.9), '#3b7a71', { at: [-3, 0.12, 0.4], size: [1.35, 0.8, 1] }), hiker, ...bars, none, phone, ...waves, mail, ...dots, tower, ...halo, ...screens, help, ...snow)
  return { root, cuts: [[[1.1, 3, 10.9], [0.6, 1.65, 0]], [[1.1, 2.6, 9.6], [0.1, 1.15, 0.5]], [[-1.9, 2.3, 7.2], [-3, 1.2, 0]], [[-1.5, 1.4, 6.8], [-2, 0.95, 0.5]], [[0.7, 2.6, 11.4], [0.1, 1.45, 0]], [[0.5, 3.1, 12.2], [0.1, 1.45, 0]]], act: (all, t) => {
    const gone = 1 - at(all, 1.92, 2.08), bad = at(all, 1.62, 1.8), k1 = at(all, 0.45, 0.82), u = Math.max(0, all - 2)
    wish.set(typed.slice(0, Math.max(1, Math.round(typed.length * clamp((all - 0.06) / 0.36)))), undefined, undefined, typed); pop(wish, (all > 0.02 ? 1 : 0) * (1 - at(all, 0.95, 1.1))); pop(bill, at(all, 0.76, 0.88) * (1 - at(all, 0.95, 1.1)))
    pins.forEach((p, i) => { pop(p, at(all, 0.42 + i * 0.13, 0.54 + i * 0.13) * (1 - at(all, 1.0, 1.12))); pop(towns[i], at(all, 0.48 + i * 0.13, 0.6 + i * 0.13) * (1 - at(all, 1.0, 1.12))) }); steps.forEach((s, i) => (s.visible = (i + 0.5) / 22 < k1 && all < 2))
    folk.forEach((f, i) => { const k = clamp((all - 1.1 - i * 0.12) / 0.3); f.visible = k > 0 && gone > 0.01; f.scale.setScalar(Math.max(0.01, gone)); f.position.y = 3.6 * drop(k) - (i === 2 ? bad * 1.8 : 0); pop(tags[i], at(all, 1.36 + i * 0.07, 1.46 + i * 0.07) * gone * (i === 2 ? 1 - at(all, 1.72, 1.82) : 1)) }); tags[2].set('Not checked', bad > 0.05 ? RED : C.white, bad > 0.05 ? C.white : C.ink)
    pop(tower, at(all, 2.1, 2.3)); hiker.visible = all > 1.5; bars.forEach((b, i) => (b.scale.y = mix(1, 0.06, at(u, 0.12 + i * 0.13, 0.3 + i * 0.13)))); pop(none, at(u, 0.6, 0.78) * (1 - at(u, 1.85, 2)))
    hiker.rotation.z = Math.sin(t * 9) * 0.02 * (1 - at(u, 3.4, 3.7)); bars.forEach((b) => (b.visible = u < 2 && all > 1.5))
    const up = at(u, 0.85, 1.2) * (1 - at(u, 2.2, 2.5)); phone.visible = up > 0.01; phone.position.y = mix(-1.6, 1.45, up); sos.scale.setScalar(1 - 0.16 * at(u, 1.4, 1.5) * (1 - at(u, 1.62, 1.72)))
    waves.forEach((w, i) => { const k = clamp((u - 1.45 - i * 0.12) / 0.45); w.visible = k > 0 && k < 1; w.position.copy(phone.position); w.position.z += 0.15; w.scale.setScalar(0.4 + k * 1.05) })
    const go = at(u, 1.9, 2.85); way.getPoint(go, mail.position); pop(mail, at(u, 1.62, 1.85) * (1 - at(u, 2.86, 2.98))); mail.rotation.set(0, Math.sin(go * 6) * 0.5, Math.sin(go * Math.PI * 2) * 0.35)
    dots.forEach((d, i) => (d.visible = (i + 0.5) / 16 < go && u < 3.5)); tower.blink(t, at(u, 2.8, 2.95))
    screens.forEach((s, i) => { const k = at(u, 2.95 + i * 0.09, 3.2 + i * 0.09); pop(s, k); s.position.set(mix(2.7, -1 + i * 1.3, k), mix(1.6, [3.3, 3.55, 3.55, 3.3][i], k), mix(0.4, 0.5, k)) })
    const w = at(u, 3.2, 3.85); help.visible = u > 3.05; help.position.set(mix(2.2, -1.75, w), Math.abs(Math.sin(w * 22)) * 0.12, 1.35)
    halo.forEach((h, i) => { const k = (t * 0.5 + i * 0.5) % 1; h.visible = u > 3; h.scale.setScalar(0.6 + k * 1.3) }); snow.forEach((s, i) => { s.visible = all > 1.95; s.position.y = (((i * 0.77 - t * 0.35) % 5) + 5) % 5 })
  } }
})

// 2. BharatPure: a low offer, a fair price, and a truck with a plan.
const bharatpure = film(() => {
  const bush = (x: number, z: number) => ball(0.2, C.leaf, { at: [x, 0.14, z], size: [1.15, 0.9, 1] })
  const sack = (x: number, y: number, z: number) => group({ at: [x, y, z] }, ball(0.36, C.stone, { size: [1, 0.95, 0.9] }), ball(0.25, C.orange, { at: [0, 0.22, 0], size: [1, 0.55, 1] }))
  const farmer = pawn(C.leaf, { at: [-2.7, 0, 0.3], turn: [0, 0.5, 0] }), buyer = pawn(C.black, { turn: [0, -0.6, 0] }), offer = sign('₹120', 1.35, 0.68, { at: [-1.35, 2.05, 0.4] })
  const engine = rack({ at: [2.3, 0, -0.3] }), bars = [0.45, 0.85, 1.25].map((h, i) => group({ at: [1.93 + i * 0.37, 1.76, -0.3] }, box(0.28, h, 0.28, [C.peach, C.mint, C.orange][i], { at: [0, h / 2, 0] }))), fair = sign('Fair: ₹175 to ₹194', 2.5, 0.52, { at: [2.3, 3.45, -0.2] }, C.mint)
  const chat = group({ at: [-1.35, 3.1, 0.5] }, sign('31.6% below fair', 2.1, 0.5, {}, C.ink, C.white), slab([[-0.14, 0], [0.14, 0], [-0.1, -0.24]], 0.08, C.black, { at: [-0.7, -0.28, 0] }))
  const store = group({ at: [0.35, 0, -1.9] }, box(1.9, 1.3, 1.1, C.white, { at: [0, 0.65, 0] }), slab([[-1.15, 0], [1.15, 0], [0, 0.65]], 1.25, C.mint, { at: [0, 1.32, 0] }), sign('Cold store\n2.2 km', 1.2, 0.66, { at: [0, 0.68, 0.58] }, C.paper))
  const road = path([[6.2, 0.03, 1.3], [7.3, 0.03, -1.1], [9, 0.03, -1.5], [10.6, 0.03, -0.3], [9.8, 0.03, 1.3], [8, 0.03, 0.7]], true), lorry = truck({ size: [0.5, 0.5, 0.5] }), stops = [0.17, 0.36, 0.55, 0.76]
  const homes = stops.map((k, i) => { const p = road.getPointAt(k); return group({ at: [p.x + [-0.2, 0.2, 0.85, -0.1][i], 0, p.z + [-0.85, -0.85, 0.1, 0.95][i]] }, box(0.6, 0.5, 0.55, C.white, { at: [0, 0.25, 0] }), slab([[-0.42, 0], [0.42, 0], [0, 0.34]], 0.66, i % 2 ? C.orange : C.leaf, { at: [0, 0.5, 0] })) })
  const flags = homes.map((h) => sign('✓', 0.36, 0.36, { at: [h.position.x, 1.35, h.position.z] }, C.mint))
  const root = group({ at: [0, -0.7, 0] }, ball(1.25, C.glow, { at: [4.6, 3.9, -8], ink: false, mat: own('#ffb45e') }), land('#f0c788', 4.9, 2.9), land('#f0c788', 3.4, 2.7, { at: [8.4, -0.06, 0] }), ...Array.from({ length: 24 }, (_, i) => bush(-3.6 + (i % 8) * 0.95, -1.15 - Math.floor(i / 8) * 0.52)).filter((b) => Math.abs(b.position.x - 0.35) > 1.25 && b.position.x < 1.4),
    farmer, buyer, sack(-1.75, 0.32, 0.35), sack(-1.05, 0.32, 0.5), sack(-1.4, 0.8, 0.4), offer, engine, ...bars, fair, chat, store, solid(new T.TubeGeometry(road, 90, 0.17, 8, true).scale(1, 0.12, 1), C.paper, { ink: false }), ...homes, ...flags, lorry)
  return { root, cuts: [[[-0.6, 2.2, 8.8], [-1.2, 0.75, 0]], [[2.2, 2.4, 9], [1.7, 1.35, 0]], [[-1.4, 2.5, 9.2], [-0.8, 1.05, 0]], [[8.5, 5.8, 9.2], [8.5, -0.4, 0]]], act: (u, t) => {
    buyer.position.set(mix(1.7, -0.15, at(u, 0.05, 0.45)) + at(u, 2.35, 2.65) * 1.2, Math.abs(Math.sin(at(u, 0.05, 0.45) * 12)) * 0.08, 0.75); buyer.rotation.z = -0.22 * at(u, 2.3, 2.45) * (1 - at(u, 2.6, 2.8)); farmer.rotation.x = 0.12 * (1 - at(u, 2.3, 2.5))
    pop(offer, at(u, 0.4, 0.58) * (1 - at(u, 0.95, 1.1)) + at(u, 1.95, 2.1)); offer.set('₹120', u > 2.15 ? RED : C.white, u > 2.15 ? C.white : C.ink); offer.rotation.z = Math.sin(u * 60) * 0.1 * at(u, 2.1, 2.2) * (1 - at(u, 2.3, 2.45))
    engine.blink(t, at(u, 0.95, 1.1)); bars.forEach((b, i) => { const k = at(u, 1.08 + i * 0.13, 1.35 + i * 0.13); b.visible = k > 0.01; b.scale.y = Math.max(0.01, k) }); pop(fair, at(u, 1.5, 1.7) * (1 - at(u, 1.95, 2.08))); pop(chat, at(u, 2.12, 2.32)); store.position.y = mix(-2.4, 0, at(u, 2.4, 2.7)); store.visible = u > 2.38
    const k = at(u, 3.05, 3.9) * 0.93, p = road.getPointAt(k), d = road.getTangentAt(k); lorry.position.copy(p); lorry.rotation.y = Math.atan2(-d.z, d.x); lorry.roll(k * 22); flags.forEach((f, i) => pop(f, clamp((k - stops[i]) * 14)))
  } }
})

// 3. CodeVerter: two languages, two answers.
const codeverter = film(() => {
  const stand = (x: number) => group({ at: [x, 0, 0] }, box(0.3, 0.7, 0.14, C.white, { at: [0, 0.35, -0.05] }), box(1.1, 0.1, 0.7, C.white, { at: [0, 0.05, 0] }))
  const py = sign('print(-7 // 2)', 2.5, 1.5, { at: [-1.85, 1.5, 0], turn: [0, 0.2, 0] }, '#0b2422', C.glow), js = sign('', 2.5, 1.5, { at: [1.85, 1.5, 0], turn: [0, -0.2, 0] }, '#0b2422', C.mint)
  const names = [sign('Python', 1.05, 0.34, { at: [-1.85, 2.55, 0.1], turn: [0, 0.2, 0] }, C.white), sign('JavaScript', 1.3, 0.34, { at: [1.85, 2.55, 0.1], turn: [0, -0.2, 0] }, C.white)]
  const cog = group({ at: [0, 0.95, 0.48] }, ring(0.3, 0.075, C.orange), ...Array.from({ length: 8 }, (_, i) => box(0.13, 0.13, 0.12, C.orange, { at: [Math.cos((i * Math.PI) / 4) * 0.42, Math.sin((i * Math.PI) / 4) * 0.42, 0], turn: [0, 0, (i * Math.PI) / 4] }, 0.02)))
  const mill = group({ at: [0, 0, -0.35] }, box(1.15, 1.6, 0.8, C.black, { at: [0, 0.8, 0] }, 0.1), cog), tag = sign('C++17', 0.9, 0.32, { at: [0, 1.86, -0.1] }, C.orange), packet = sign('{ }', 0.5, 0.5, {}, C.glow)
  const pods = [-1.85, 1.85].map((x) => group({ at: [x, 0, 1.15] }, drum(0.55, 0.6, 0.18, C.white, { at: [0, 0.09, 0] }), ...[0, 1, 2].map((i) => ball(0.1, [C.orange, C.mint, C.glow][i]))))
  const out = [sign('−4', 1.1, 0.95, {}, C.glow), sign('−3', 1.1, 0.95, {}, C.glow)], not = sign('≠', 1, 1, { at: [0, 2.7, 1.25] }, RED, C.white)
  const stars = Array.from({ length: 26 }, (_, i) => box(0.05, 0.05, 0.05, i % 2 ? C.mint : C.glow, { at: [((i * 3.1) % 11) - 5.5, ((i * 1.3) % 5) - 0.3, -3 - (i % 3)], ink: false }))
  const root = group({ at: [0, -0.95, 0] }, land('#1a514b', 4.2, 2.3), stand(-1.85), stand(1.85), py, js, ...names, mill, tag, packet, ...pods, ...out, not, ...stars), code = 'console.log(\nMath.trunc(-7 / 2))'
  return { root, cuts: [[[-0.9, 1.9, 7], [-1.5, 0.75, 0]], [[1.2, 1.9, 8.4], [0.9, 0.85, 0]], [[0, 2.7, 10.4], [0, 0.95, 0]], [[0, 2.1, 10.2], [0, 1.15, 0]]], act: (u, t) => {
    const k = at(u, 1.15, 1.8); js.set(code.slice(0, Math.round(code.length * k)), undefined, undefined, code); pop(names[1], at(u, 1.05, 1.2)); cog.rotation.z = -u * 9 - t * 0.4
    const go = at(u, 0.85, 1.3); pop(packet, at(u, 0.78, 0.9) * (1 - at(u, 1.25, 1.35))); packet.position.set(mix(-1.6, 1.4, go), 1.5 + Math.sin(go * Math.PI) * 0.75, 0.75); packet.rotation.y = go * Math.PI * 2
    pods.forEach((p, i) => { pop(p, at(u, 1.95 + i * 0.06, 2.15 + i * 0.06) * (1 - at(u, 3.1, 3.25))); p.children.slice(1).forEach((b, j) => { const a = u * 16 + t * 2 + (j * Math.PI * 2) / 3; b.position.set(Math.cos(a) * 0.36, 0.4 + Math.sin(a * 2) * 0.12, Math.sin(a) * 0.36) }) })
    out.forEach((o, i) => { const s = i ? 1 : -1, m = at(u, 3.05, 3.4); pop(o, at(u, 2.5 + i * 0.08, 2.68 + i * 0.08)); o.position.set(s * mix(1.85, 1.22, m), mix(3.35, 2.7, m), mix(0.4, 1.2, m)); o.rotation.y = -s * 0.2 * (1 - m) }); out[1].set('−3', u > 3.42 ? RED : C.glow, u > 3.42 ? C.white : C.ink)
    pop(not, at(u, 3.38, 3.52)); not.rotation.z = Math.sin(u * 50) * 0.12 * (1 - at(u, 3.5, 3.75)); stars.forEach((s, i) => (s.rotation.x = t * 0.5 + i))
  } }
})

// 4. PeoplePay360: a second contract meets the database.
const peoplepay360 = film(() => {
  const M = 0.62, X = (m: number) => -6 * M + m * M
  const deal = (a: number, b: number, c: string, name: string) => { const w = (b - a) * M - 0.06; return group({}, box(w, 0.72, 0.95, c, {}, 0.08), sign(name, w * 0.72, 0.4, { at: [0, 0.12, 0.5] })) }
  const old = deal(0, 6, C.orange, 'Jan to June'), raise = deal(3, 9, C.mint, 'April to Sept'), clash = own(RED), zone = box(3 * M, 0.06, 1.2, RED, { at: [X(4.5), 0.13, 0], mat: clash, ink: false })
  const plates = [0, 1, 2].map((i) => drum(1.15, 1.15, 0.62, i === 2 ? C.orange : C.white)), db = group({ at: [0, 0, -2] }, ...plates), no = sign('No.', 1.2, 0.8, { at: [X(4.5), 3.1, 0.6] }, RED, C.white)
  const piles = [0, 1, 2, 3, 4].map((i) => Array.from({ length: 6 }, (_, k) => drum(0.29, 0.29, 0.13, C.glow, { at: [-1.8 + i * 0.9, 0.07 + k * 0.14, 1.95] }))), what = sign('What if?', 1.7, 0.5, { at: [0, 3.1, 0] }, C.ink, C.white), who = pawn(C.black, { turn: [0, 0.35, 0] })
  const root = group({ at: [0, -0.75, 0] }, land('#c9e9dd', 5.4, 3), box(12 * M + 0.2, 0.12, 1.5, C.white, { at: [0, 0.05, 0.05] }), ...Array.from({ length: 11 }, (_, i) => box(0.03, 0.02, 1.2, C.stone, { at: [X(i + 1), 0.12, 0], ink: false })), sign('J|F|M|A|M|J|J|A|S|O|N|D', 12 * M, 0.36, { at: [0, 0.12, 1.12], turn: [-0.95, 0, 0] }), zone, old, raise, db, no, ...piles.flat(), what, who)
  return { root, cuts: [[[-1.3, 2.6, 8.8], [-1.4, 0.75, 0]], [[0.4, 2.7, 10.8], [-0.5, 1.05, 0]], [[1, 2.5, 11], [-0.1, 1.2, 0]], [[0, 3.4, 11.4], [0, 0.95, 0.3]]], act: (u, t) => {
    const a = at(u, 0.1, 0.55); old.position.set(X(3), 0.5 + drop(clamp((u - 0.1) / 0.5)) * 3.4, 0); old.visible = a > 0; who.visible = a > 0; who.position.set(X(0.9), old.position.y + 0.36 + Math.abs(Math.sin(at(u, 0.6, 0.9) * 9)) * 0.16, 0)
    const fall = at(u, 1.05, 1.5), hit = clamp((u - 2.12) / 0.6), b = raise; b.visible = u > 1.02 && hit < 1
    b.position.set(X(6) + hit * 5.2, mix(4.6, 1.75, fall) - at(u, 2, 2.12) * 0.5 * (1 - at(u, 2.12, 2.2)) + Math.sin(hit * Math.PI) * 1.5 - hit * hit * 1.4, hit * 0.8); b.rotation.set(0, hit * 1.2, -hit * 5)
    zone.visible = u > 1.45 && u < 2.7; dye(clash, Math.sin(t * 7) > 0 || u > 2 ? RED : C.orange); plates.forEach((p, i) => { const k = at(u, 1.85 + i * 0.06, 2.1 + i * 0.06); p.position.y = mix(-1.5, 0.34 + i * 0.66, k); p.visible = k > 0.01; p.scale.setScalar(1 + 0.12 * at(u, 2.1, 2.16) * (1 - at(u, 2.16, 2.4))) })
    pop(no, at(u, 2.16, 2.3) * (1 - at(u, 2.9, 3))); const pay = at(u, 3.05, 3.45) * (1 - at(u, 3.6, 3.85)) * 30; piles.forEach((p, i) => p.forEach((c, k) => { const s = clamp(pay - (k * 5 + i)); c.visible = s > 0; c.position.y = 0.07 + k * 0.14 + (1 - s) * 0.9 })); pop(what, at(u, 3.02, 3.15)); what.set(u > 3.58 ? 'Rolled back' : 'What if?', u > 3.58 ? C.orange : C.ink, u > 3.58 ? C.ink : C.white)
  } }
})

// 5. Latent: a forged ticket at the gate.
const latent = film(() => {
  const web = group({ at: [-2.75, 2.35, -0.2], turn: [0, 0.16, 0] }, sign('Payment\nsuccessful', 2.3, 1.25), box(2.42, 0.26, 0.12, C.orange, { at: [0, 0.8, 0] }), ...[0, 1, 2].map((i) => ball(0.05, C.white, { at: [-1.02 + i * 0.17, 0.8, 0.07], ink: false })))
  const cheat = pawn(C.black, { at: [-3.5, 0, 0.8], turn: [0, 0.6, 0] }), pal = pawn(C.orange, { at: [-2.5, 0, 1.2], turn: [0, 0.6, 0] }), fake = sign('Meal\nticket', 0.95, 0.62), real = sign('Meal\nticket', 0.95, 0.62, {}, C.mint), server = rack({ at: [1.1, 0, -1.6], size: [1.15, 1.15, 1.15] })
  const arm = group({ at: [0.75, 1.02, -0.45] }, ...[0, 1, 2, 3, 4].map((i) => box(0.12, 0.13, 0.42, i % 2 ? C.white : C.orange, { at: [0, 0, 0.2 + i * 0.42] }, 0.02))), gate = group({}, box(0.32, 1.2, 0.32, C.black, { at: [0.75, 0.6, -0.55] }), arm)
  const good = [0, 2, 1, 3, 0, 1, 2, 0], bad = [0, 2, 3, 3, 1, 1, 0, 2], hue = [C.mint, C.orange, C.glow, C.white], cell = (y: number) => good.map((_, i) => { const m = own(C.white); return { m, o: box(0.3, 0.3, 0.3, C.white, { at: [-0.15 + i * 0.37, y, -0.2], mat: m }) } }), sent = cell(3.12), calc = cell(2.5), marks = [sign('Sent', 0.95, 0.32, { at: [-0.98, 3.12, -0.2] }, C.ink, C.white), sign('Worked out', 0.95, 0.32, { at: [-0.98, 2.5, -0.2] }, C.ink, C.white)]
  const lid = solid(new T.SphereGeometry(0.52, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), C.white, { at: [0, 0.1, 0] }), dinner = group({ at: [2.95, 0.62, 0.5] }, drum(0.72, 0.6, 0.1, C.mint), ball(0.26, C.orange, { at: [-0.12, 0.14, 0], size: [1, 0.6, 1] }), ball(0.18, C.leaf, { at: [0.2, 0.13, 0.12], size: [1, 0.7, 1] }), lid, ball(0.07, C.orange, { at: [0, 0.66, 0] })), knob = dinner.children[4]
  const root = group({ at: [0, -0.8, 0] }, land('#f6cfa9', 5.2, 2.7), web, cheat, pal, server, gate, fake, real, ...sent.map((c) => c.o), ...calc.map((c) => c.o), ...marks, drum(0.55, 0.65, 0.56, C.white, { at: [2.95, 0.28, 0.5] }), dinner)
  return { root, cuts: [[[-1.8, 2.2, 8.2], [-2.6, 0.95, 0]], [[-0.4, 2.3, 9.2], [-0.7, 0.8, 0]], [[0.8, 2.5, 9.6], [0.6, 1.3, 0]], [[0.7, 2.5, 11.6], [0.5, 1.05, 0]]], act: (u, t) => {
    pop(web, at(u, 0.1, 0.35) * (1 - at(u, 0.98, 1.15))); web.rotation.z = Math.sin(t * 1.4) * 0.02; const go = at(u, 0.85, 1.55), out = at(u, 3.05, 3.3)
    pop(fake, at(u, 0.72, 0.9)); fake.position.set(mix(-2.6, -0.1, go) - out * 0.6, mix(1.5, 1.05, go) + Math.sin(go * Math.PI) * 0.6 - out * 0.98, 0.55); fake.rotation.set(-out * 1.45, (1 - go) * -0.9, 0); fake.set('Meal\nticket', u > 2.75 ? RED : C.white, u > 2.75 ? C.white : C.ink)
    server.blink(t, at(u, 1.6, 2)); const honest = u > 3.28, row = honest ? good : bad, wrong = u > 2.7 && !honest
    marks.forEach((m, i) => pop(m, at(u, 1.95 + i * 0.25, 2.1 + i * 0.25)))
    sent.forEach((c, i) => { pop(c.o, at(u, 1.98 + i * 0.03, 2.12 + i * 0.03)); dye(c.m, wrong && row[i] !== good[i] ? RED : hue[row[i]]); c.o.rotation.z = wrong && row[i] !== good[i] ? Math.sin(t * 9 + i) * 0.14 : 0 }); calc.forEach((c, i) => { pop(c.o, at(u, 2.25 + i * 0.035, 2.4 + i * 0.035)); dye(c.m, hue[good[i]]) })
    const come = at(u, 3.18, 3.5), pass = at(u, 3.62, 3.82); pop(real, at(u, 3.12, 3.25) * (1 - at(u, 3.8, 3.88))); real.position.set(mix(mix(-2.3, 0, come), 2.7, pass), 1.2 + Math.sin(come * Math.PI) * 0.5, 0.75); arm.rotation.x = -1.35 * at(u, 3.5, 3.65); pal.position.x = mix(-2.5, -0.9, come); cheat.rotation.z = 0.2 * out
    const open = at(u, 3.8, 3.97); lid.position.set(open * 0.5, 0.1 + open * 0.7, -open * 0.2); lid.rotation.z = -open * 0.7; knob.position.set(open * 0.85, 0.66 + open * 0.62, -open * 0.2)
  } }
})

// 6. B-Cart: forty boxes, two sales, one lock. Each box stands for five.
const bcart = film(() => {
  const stock = Array.from({ length: 8 }, (_, i) => crate(i % 3 ? C.peach : C.orange, 0.56, {})), home = (i: number): V => [-1.05 + (i % 4) * 0.7, i < 4 ? 0.48 : 1.36, 0]
  const shelf = group({}, ...[0.12, 1, 1.9].map((y) => box(3.1, 0.1, 0.85, C.white, { at: [0, y, 0] })), ...[-1.5, 1.5].map((x) => box(0.1, 1.95, 0.85, C.black, { at: [x, 0.98, 0] })))
  const cellBoard = sign('40', 1.3, 0.95), left = pawn(C.orange, { at: [-2.4, 0, 0.9], turn: [0, 0.7, 0] }), right = pawn(C.leaf, { at: [2.4, 0, 0.9], turn: [0, -0.7, 0] }), wants = [sign('Sell 25', 1.15, 0.42, { at: [-2.45, 1.75, 0.9] }), sign('Sell 25', 1.35, 0.42, { at: [2.45, 1.75, 0.9] })]
  const cart = group({ at: [-2.2, 0, 1.9] }, box(1.7, 0.12, 0.8, C.black, { at: [0, 0.22, 0] }), ...[-0.6, 0.6].map((x) => ball(0.13, C.white, { at: [x, 0.13, 0.36] })))
  const rows = [sign('Received|+40', 2.7, 0.42, {}, C.mint), sign('Sold|−25', 2.7, 0.42, {}, C.peach), sign('Left|15', 2.7, 0.42, {}, C.ink, C.white)]
  const bow = group({}, ring(0.27, 0.065, C.black, {}, Math.PI), box(0.13, 0.22, 0.13, C.black, { at: [-0.27, -0.08, 0] }), box(0.13, 0.22, 0.13, C.black, { at: [0.27, -0.08, 0] })), lock = group({ at: [0, 0, 0.75] }, bow, box(0.86, 0.7, 0.3, C.orange, { at: [0, -0.4, 0] }, 0.1), ball(0.09, C.ink, { at: [0, -0.36, 0.15], ink: false }), box(0.07, 0.2, 0.04, C.ink, { at: [0, -0.48, 0.15], ink: false }))
  const root = group({ at: [0, -1, 0] }, land('#cdeadf', 4.9, 2.9), shelf, ...stock, cellBoard, left, right, ...wants, cart, ...rows, lock)
  return { root, cuts: [[[0.6, 2.2, 10.6], [0, 0.9, 0]], [[0.9, 2.7, 9.8], [0, 1.3, 0]], [[-0.9, 2.7, 11], [-0.4, 1.15, 0]], [[1, 2.6, 11.2], [0.2, 1.2, 0]]], act: (u, t) => {
    const off = at(u, 1.05, 1.5); cellBoard.position.set(off * 1.4, 2.62 - off * off * 4, off * 1.6); cellBoard.rotation.set(off * 0.6, 0, -off * 2.4); cellBoard.visible = off < 1
    pop(wants[0], at(u, 0.35, 0.5) * (1 - at(u, 2.75, 2.85))); pop(wants[1], at(u, 0.48, 0.63) * (1 - at(u, 1.1, 1.2)) + at(u, 3.05, 3.2)); const no = u > 3.45; wants[1].set(no ? 'No. 15 left' : 'Sell 25', no ? RED : C.white, no ? C.white : C.ink); wants[1].rotation.z = Math.sin(u * 60) * 0.09 * at(u, 3.44, 3.5) * (1 - at(u, 3.6, 3.8))
    rows.forEach((r, i) => { const a = [1.42, 2.72, 3.22][i], k = at(u, a, a + 0.2); pop(r, k); r.position.set(0, 3.78 - i * 0.6 + (1 - k) * 0.8, 0.1) })
    const on = at(u, 2.02, 2.2), free = at(u, 2.86, 2.98); lock.position.y = mix(4.4, 1.55, on); lock.visible = u > 1.98 && u < 3.25; lock.scale.setScalar(Math.max(0.01, 1 - at(u, 3.05, 3.2))); bow.position.y = 0.18 * (1 - at(u, 2.18, 2.26) + free); bow.rotation.y = free * 0.9
    stock.forEach((b, i) => { const n = [4, 5, 0, 1, 6].indexOf(i), k = n < 0 ? 0 : at(u, 2.3 + n * 0.07, 2.52 + n * 0.07), [x, y, z] = home(i), tx = -2.7 + (n % 3) * 0.5, ty = n < 3 ? 0.56 : 1.1; b.position.set(mix(x, tx + (n > 2 ? 0.25 : 0), k), mix(y, ty, k) + Math.sin(k * Math.PI) * 1.1, mix(z, 2, k)); b.scale.setScalar(mix(1, 0.86, k)); b.rotation.y = n < 0 ? Math.sin(t * 5 + i) * 0.05 * at(u, 3.4, 3.5) : 0 })
    left.position.y = Math.abs(Math.sin(at(u, 0.3, 0.6) * 9)) * 0.12 + Math.abs(Math.sin(at(u, 2.7, 3) * 9)) * 0.14; right.position.set(mix(2.4, 2.2, at(u, 3, 3.2)) + at(u, 3.5, 3.7) * 0.2, 0, 0.9); right.rotation.z = -0.14 * at(u, 3.46, 3.6)
  } }
})

// 7. LEVO: nine lamps and a barrier.
const levo = film(() => {
  const van = truck({}), crates = [crate(C.peach, 0.62, { at: [-0.5, 0.36, 0.05] }), crate(C.orange, 0.62, { at: [0.18, 0.36, -0.05] })], extra = crate(C.leaf, 0.74, {}); van.load.add(...crates)
  const lamps = Array.from({ length: 9 }, (_, i) => { const m = own(C.stone); return { m, g: group({ at: [-3.2 + i * 0.8, 0, -1.55] }, box(0.09, 1.5, 0.09, C.black, { at: [0, 0.75, 0] }, 0.03), ball(0.2, C.stone, { at: [0, 1.62, 0], mat: m })) } })
  const arm = group({ at: [2.15, 0.95, -0.75] }, ...[0, 1, 2, 3, 4, 5].map((i) => box(0.12, 0.14, 0.42, i % 2 ? C.white : C.orange, { at: [0, 0, 0.2 + i * 0.42] }, 0.02))), weigh = sign('6,200 kg', 1.6, 0.52, {}, RED, C.white)
  const hook = group({}, tube([[0, 0.45, 0], [0, 6, 0]], 0.03, C.black), ring(0.12, 0.035, C.black, { at: [0, 0.44, 0] })), log = ['Trip', 'Vehicle', 'Driver', 'Log'].map((s, i) => sign(s, 1.12, 0.56, {}, [C.mint, C.white, C.glow, C.peach][i]))
  const root = group({ at: [0, -0.95, 0] }, land('#f3d9a4', 5.4, 2.9), box(13, 0.05, 1.7, '#5c6f6b', { at: [2.4, 0.01, 0.35], ink: false }, 0.02), ...Array.from({ length: 11 }, (_, i) => box(0.5, 0.02, 0.07, C.white, { at: [-3.4 + i * 1.15, 0.045, 0.35], ink: false }, 0.005)), box(3.2, 0.08, 1.75, C.stone, { at: [-0.7, 0.05, 0.35] }, 0.03), ...lamps.map((l) => l.g), box(0.32, 1.15, 0.32, C.black, { at: [2.15, 0.57, -0.85] }), arm, van, extra, hook, weigh, ...log)
  return { root, cuts: [[[0.6, 2, 8.6], [-0.5, 0.55, 0]], [[0.4, 2.9, 10.4], [0, 0.45, 0]], [[-0.4, 2.4, 10.4], [0.1, 0.95, 0]], [[-0.2, 2.4, 11.6], [0.5, 1, 0]]], act: (u, t) => {
    const lift = at(u, 2.1, 2.6), gone = at(u, 2.6, 2.85), go = clamp((u - 3.5) / 0.5) ** 2 * 7.5, heavy = 1 - at(u, 2.12, 2.3)
    van.position.set(-0.7 + go, 0.1 - go * 0.004, 0.35); van.roll(go); van.top.rotation.z = heavy * 0.07; van.top.position.y = -heavy * 0.1 + Math.sin(t * 17) * 0.006
    extra.position.set(-1.28, 1.66 - heavy * 0.12 + lift * 2.1 + gone * 2.5, 0.35); extra.rotation.y = lift * 0.8; extra.visible = gone < 1; hook.position.set(-1.28, mix(6, extra.position.y, at(u, 1.9, 2.1)), 0.35); hook.visible = u > 1.88 && gone < 1
    pop(weigh, at(u, 0.2, 0.4) * (1 - at(u, 3, 3.1))); weigh.position.set(0.55, 2.75, 0.5); const ok = u > 2.55; weigh.set(ok ? '5,000 kg' : '6,200 kg', ok ? C.mint : RED, ok ? C.ink : C.white)
    lamps.forEach((l, i) => { const a = 1.08 + i * 0.07, last = i === 8, lit = u > a; dye(l.m, !lit ? C.stone : last && u < 2.68 ? RED : '#3fae6a'); l.g.children[1].scale.setScalar(1 + 0.5 * at(u, a, a + 0.05) * (1 - at(u, a + 0.05, a + 0.2)) + (last && lit && u < 2.68 ? 0.18 + Math.sin(t * 8) * 0.12 : 0)) })
    arm.rotation.x = -1.35 * at(u, 3.34, 3.5); log.forEach((s, i) => { const k = at(u, 2.98, 3.26); s.visible = k > 0.01; s.position.set(mix([-6, -3, 3, 6][i], -1.6 + i * 1.3, k), mix([3, 6, 6, 3][i], 3.15, k), 0.3); s.rotation.z = (1 - k) * (i - 1.5); s.scale.setScalar(1 + 0.16 * at(u, 3.24, 3.29) * (1 - at(u, 3.29, 3.42))) })
  } }
})

export const films: Record<string, (el: HTMLElement) => Built> = { 'film-aaraksha': aaraksha, 'film-bharatpure': bharatpure, 'film-codeverter': codeverter, 'film-peoplepay360': peoplepay360, 'film-latent': latent, 'film-b-cart': bcart, 'film-levo': levo }
