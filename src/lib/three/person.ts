// The person who lives on this site. The head and eyes follow the pointer.
import { ball, box, drum, group, paint, ring, slab, solid, spin, tube, C, T, Spring, type Look } from './kit'

export function head() {
  const g = group()
  const skull = spin([[0, -0.57], [0.17, -0.545], [0.31, -0.39], [0.41, -0.12], [0.445, 0.12], [0.41, 0.36], [0.24, 0.52], [0, 0.56]], C.skin, { size: [1, 1, 1.03] }) // narrows to the jaw
  const ears = [-1, 1].map((s) => ball(0.125, C.skin, { at: [s * 0.46, -0.03, 0], size: [0.6, 1, 0.8] }))
  const nose = ball(0.07, C.skin, { at: [0, -0.06, 0.48], size: [0.72, 1.05, 1] })
  const mouth = ring(0.105, 0.011, C.ink, { at: [0, -0.2, 0.392], turn: [0.2, 0, Math.PI + 0.5], ink: false }, Math.PI - 1)
  const eyes = [-1, 1].map((s) => group({ at: [s * 0.18, 0.05, 0.43] }, ball(0.082, C.white, { size: [1, 0.82, 0.5] }), ball(0.054, '#5b3018', { at: [0, 0, 0.02], size: [0.95, 1, 0.6], ink: false }), ball(0.032, C.ink, { at: [0, 0, 0.037], size: [0.9, 1, 0.6], ink: false }), ball(0.015, C.white, { at: [0.015, 0.02, 0.054], ink: false })))
  const brows = [-1, 1].map((s) => tube([[s * 0.09, 0.2, 0.475], [s * 0.2, 0.225, 0.455], [s * 0.3, 0.195, 0.39]], 0.023, C.hair))
  // A long fringe parted on one side and swept across, with a mullet at the neck
  const lock = ([r, ...n]: number[]) => { // a curved tuft through three or four points, thick at the root and thin at the tip
    const c = new T.CatmullRomCurve3(Array.from({ length: n.length / 3 }, (_, i) => new T.Vector3(n[i * 3], n[i * 3 + 1], n[i * 3 + 2])))
    c.arcLengthDivisions = 30
    const geo = new T.TubeGeometry(c, 14, r, 8), p = geo.attributes.position, v = new T.Vector3()
    for (let j = 0; j <= 14; j++) { const u = j / 14, k = Math.sqrt(Math.min(1, u * 5)) * (1 - u ** 2.4), m = c.getPointAt(u); for (let i = j * 9; i < j * 9 + 9; i++) { v.fromBufferAttribute(p, i).lerp(m, 1 - k); p.setXYZ(i, v.x, v.y, v.z) } }
    return solid(geo, C.hair, { ink: false })
  }
  const hair = group({}, solid(new T.SphereGeometry(0.515, 30, 18, 0, Math.PI * 2, 0, 1.5), C.hair, { at: [0, 0.075, -0.05], size: [0.95, 1.1, 1.02], turn: [-0.5, 0, 0] }), ...[-1, 1].map((x) => ball(0.2, C.hair, { at: [x * 0.29, 0.33, 0.1], ink: false })), ...[
    // swept across the forehead
    [0.12, -0.16, 0.55, 0.2, 0.08, 0.5, 0.36, 0.27, 0.34, 0.38, 0.4, 0.14, 0.29], [0.1, -0.16, 0.54, 0.22, 0, 0.43, 0.43, 0.16, 0.37, 0.44, 0.33, 0.27, 0.37], [0.085, -0.16, 0.54, 0.22, -0.07, 0.42, 0.43, 0.03, 0.36, 0.47, 0.16, 0.285, 0.45], [0.12, -0.12, 0.58, 0.12, 0.18, 0.56, 0.22, 0.38, 0.4, 0.22, 0.48, 0.12, 0.14],
    [0.1, 0.12, 0.5, 0.26, 0.28, 0.42, 0.34, 0.4, 0.28, 0.26, 0.45, 0.1, 0.2],
    [0.1, 0.3, 0.48, 0.16, 0.4, 0.36, 0.24, 0.43, 0.24, 0.25, 0.455, 0.06, 0.16],
    // the short side of the parting
    [0.09, -0.12, 0.56, 0.2, -0.26, 0.46, 0.34, -0.36, 0.3, 0.32, -0.42, 0.1, 0.24], [0.07, -0.13, 0.55, 0.22, -0.19, 0.44, 0.41, -0.26, 0.37, 0.39, -0.34, 0.275, 0.35], [0.11, -0.14, 0.58, 0.1, -0.32, 0.5, 0.16, -0.43, 0.32, 0.12, -0.48, 0.1, 0.08],
    // volume on the crown
    [0.15, -0.2, 0.5, 0, -0.08, 0.66, 0.06, 0.12, 0.64, 0.1, 0.3, 0.5, 0.12], [0.15, -0.1, 0.5, -0.15, 0.06, 0.66, -0.1, 0.25, 0.58, -0.08, 0.42, 0.42, -0.05], [0.13, 0, 0.52, -0.2, -0.18, 0.62, -0.12, -0.36, 0.5, -0.12, -0.47, 0.36, -0.1],
    // over the ears
    [0.07, 0.4, 0.34, 0.02, 0.46, 0.18, 0.06, 0.45, -0.02, 0.1], [0.07, -0.4, 0.34, 0.02, -0.46, 0.18, 0.06, -0.45, -0.02, 0.1],
    [0.12, 0.4, 0.3, -0.14, 0.45, 0.08, -0.2, 0.42, -0.14, -0.26, 0.4, -0.36, -0.3], [0.12, -0.4, 0.3, -0.14, -0.45, 0.08, -0.2, -0.42, -0.14, -0.26, -0.4, -0.36, -0.3],
    // the long back, over the collar
    ...[-0.3, -0.18, -0.06, 0.06, 0.18, 0.3].map((x) => [0.12, x, 0.1, -0.36 - (0.3 - Math.abs(x)) * 0.25, x * 1.15, -0.2, -0.42, x * 1.4, -0.46 + Math.abs(x) * 0.2, -0.44]),
  ].map(lock))
  // Glasses
  const lens = (s: number) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2, q = (v: number) => Math.sign(v) * Math.abs(v) ** 0.86; return new T.Vector3(s * 0.2 + q(Math.cos(a)) * 0.166, q(Math.sin(a)) * 0.152, -Math.abs(q(Math.cos(a)) * s > 0 ? q(Math.cos(a)) : 0) * 0.05) }), true), 56, 0.014, 8, true), paint(C.hair))
  const specs = group({ at: [0, 0.02, 0.515] }, lens(-1), lens(1), tube([[-0.036, 0.03, 0], [0, 0.045, 0.012], [0.036, 0.03, 0]], 0.014, C.hair, { ink: false }), ...[-1, 1].map((s) => tube([[s * 0.362, 0.05, -0.05], [s * 0.43, 0.05, -0.2], [s * 0.45, 0.02, -0.5]], 0.014, C.hair)))
  g.add(skull, ...ears, nose, mouth, ...eyes, ...brows, hair, specs)
  const bob = new Spring(0, 0, 200, 9)
  let blink = 2
  return {
    group: g, bob, parts: { eyes, brows, smile: mouth, nose, specs },
    look(t: number, dt: number, l: Look, base: [number, number]) {
      const ease = 1 - Math.exp(-dt * 7)
      g.rotation.y += (base[0] + l.x * 0.55 - g.rotation.y) * ease
      g.rotation.x += (base[1] + l.y * 0.32 - g.rotation.x) * ease
      g.rotation.z = bob.step(dt)
      if (t > blink + 0.13) blink = t + 2 + Math.random() * 3
      const shut = t > blink ? 0.1 : 1
      eyes.forEach((e, i) => { e.scale.y = shut; e.position.x = (i ? 0.18 : -0.18) + l.x * 0.025; e.position.y = 0.05 - l.y * 0.02 })
    },
  }
}
// Hood, collar and strings for a hoodie, placed at the neck
export const hood = (o?: Parameters<typeof group>[0], c: string = C.hoodie) => group(o, ring(0.27, 0.1, c, { at: [0, -0.09, 0], turn: [1.25, 0, 0], size: [1.15, 1, 1] }), ball(0.3, c, { at: [0, -0.08, -0.27], size: [1.15, 0.75, 0.6] }), ...[-1, 1].map((s) => group({}, tube([[s * 0.1, -0.12, 0.33], [s * 0.115, -0.36, 0.39]], 0.013, C.string), ball(0.024, C.string, { at: [s * 0.115, -0.4, 0.395] }))))
export const shoe = (o: Parameters<typeof group>[0]) => group(o, box(0.27, 0.1, 0.56, C.white, { at: [0, 0.05, 0.1] }, 0.05), ball(0.2, C.orange, { at: [0, 0.17, 0.14], size: [0.66, 0.72, 1.25] }), drum(0.12, 0.13, 0.16, C.white, { at: [0, 0.27, -0.06] }))
export const mug = (o?: Parameters<typeof group>[0]) => group(o, drum(0.17, 0.16, 0.34, C.orange), ring(0.1, 0.03, C.orange, { at: [0.2, 0, 0], turn: [0, 0, -1.57] }, Math.PI), drum(0.14, 0.14, 0.02, '#5b2a10', { at: [0, 0.165, 0], ink: false }))
// A graduation cap, tassel last. A rocket, flame last. Used by a scene and by its game.
export const mortar = () => { const tassel = group({ at: [0.98, 0.42, 0.98] }, tube([[0, 0, 0], [0, -0.55, 0]], 0.018, C.orange), spin([[0, 0], [0.05, -0.04], [0.11, -0.3], [0, -0.31]], C.orange, { at: [0, -0.5, 0] }))
  return group({}, drum(0.78, 0.72, 0.5, C.black, { at: [0, 0.1, 0] }), box(2.1, 0.12, 2.1, C.black, { at: [0, 0.42, 0] }, 0.05), ball(0.08, C.orange, { at: [0, 0.5, 0] }), tube([[0, 0.51, 0], [0.5, 0.5, 0.5], [0.98, 0.44, 0.98]], 0.018, C.orange), tassel) }
export const craft = () => { const flame = group({ at: [0, -1.05, 0] }, spin([[0, 0.1], [0.24, 0], [0.18, -0.35], [0, -0.85]], C.glow), spin([[0, 0.1], [0.13, 0], [0.1, -0.22], [0, -0.5]], C.white, { ink: false }))
  return group({}, spin([[0, -0.95], [0.38, -0.94], [0.56, -0.3], [0.5, 0.5], [0.26, 1.1], [0, 1.42]], C.white), spin([[0.36, 0.86], [0.26, 1.1], [0, 1.44]], C.orange, { size: [1.04, 1.01, 1.04] }), ring(0.2, 0.05, C.black, { at: [0, 0.32, 0.5], turn: [-0.08, 0, 0] }), ball(0.19, C.mint, { at: [0, 0.32, 0.45], size: [1, 1, 0.5] }), ...[0, 1, 2].map((i) => group({ turn: [0, (i * Math.PI * 2) / 3 - Math.PI / 6, 0] }, slab([[0.42, -0.2], [0.92, -0.85], [0.88, -1.2], [0.36, -0.85]], 0.1, C.orange))), drum(0.27, 0.34, 0.18, C.black, { at: [0, -1.0, 0] }), flame) }
export { spin }
