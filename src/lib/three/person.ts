// The person who lives on this site. The head and eyes follow the pointer.
import { ball, box, drum, group, paint, ring, solid, spin, tube, C, T, Spring, type Look } from './kit'

export function head() {
  const g = group()
  const skull = ball(0.5, C.skin, { size: [0.88, 1.06, 0.92] })
  const ears = [-1, 1].map((s) => ball(0.125, C.skin, { at: [s * 0.46, -0.03, 0], size: [0.6, 1, 0.8] }))
  const nose = ball(0.075, C.skin, { at: [0, -0.06, 0.49], size: [0.8, 1.1, 1] })
  const mouth = ring(0.13, 0.011, C.ink, { at: [0, -0.17, 0.415], turn: [0.2, 0, Math.PI + 0.5], ink: false }, Math.PI - 1)
  const eyes = [-1, 1].map((s) => group({ at: [s * 0.18, 0.05, 0.43] }, ball(0.082, C.white, { size: [1, 0.82, 0.5] }), ball(0.048, C.ink, { at: [0, 0, 0.026], size: [0.9, 1, 0.6], ink: false }), ball(0.015, C.white, { at: [0.015, 0.02, 0.054], ink: false })))
  const brows = [-1, 1].map((s) => tube([[s * 0.09, 0.225, 0.455], [s * 0.18, 0.25, 0.435], [s * 0.27, 0.215, 0.39]], 0.021, C.hair))
  // A modern mullet: messy fringe on top, tight at the temples, long at the neck
  const lock = ([x, y, z, u, v, w, r]: number[]) => { // a tapered tuft, thick at the root and thin at the tip
    const a = new T.Vector3(x, y, z), b = new T.Vector3(u, v, w), n = a.distanceTo(b)
    const m = solid(new T.LatheGeometry(new T.SplineCurve([[0, -0.6], [0.8, -0.45], [1, -0.1], [0.62, 0.32], [0, 0.6]].map(([p, q]) => new T.Vector2(p, q))).getPoints(14), 14), C.hair, { ink: false })
    m.scale.set(r, n, r * 0.7); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); return m
  }
  const hair = group({}, solid(new T.SphereGeometry(0.515, 30, 18, 0, Math.PI * 2, 0, 1.5), C.hair, { at: [0, 0.075, -0.05], size: [0.95, 1.1, 1.02], turn: [-0.5, 0, 0] }),
    // fringe
    ...[[0.2, 0.56, 0.12, 0.36, 0.24, 0.4, 0.14], [0.1, 0.58, 0.14, 0.2, 0.25, 0.49, 0.14], [0, 0.58, 0.14, 0.03, 0.22, 0.52, 0.14], [-0.08, 0.58, 0.14, -0.15, 0.25, 0.5, 0.14], [-0.18, 0.56, 0.12, -0.33, 0.22, 0.41, 0.14],
      // volume on the crown
      [-0.25, 0.42, 0.05, -0.1, 0.68, 0.14, 0.2], [0, 0.45, 0.05, 0.17, 0.7, 0.12, 0.22], [0.22, 0.42, 0, 0.38, 0.58, 0.05, 0.18], [-0.2, 0.42, -0.2, -0.36, 0.6, -0.15, 0.16],
      // temples
      [0.41, 0.3, 0.1, 0.42, 0.04, 0.17, 0.05], [-0.41, 0.3, 0.1, -0.42, 0.04, 0.17, 0.05]].map(lock),
    // the long back, flicking out over the collar
    ...[[-0.3, 0, -0.34, -0.5, -0.42, -0.36, 0.13], [-0.18, 0, -0.4, -0.3, -0.52, -0.42, 0.15], [-0.05, 0, -0.42, -0.09, -0.55, -0.46, 0.16], [0.08, 0, -0.42, 0.13, -0.55, -0.46, 0.16], [0.2, 0, -0.4, 0.33, -0.51, -0.42, 0.15], [0.3, 0, -0.34, 0.51, -0.41, -0.36, 0.13]].map(lock))
  // Glasses
  const lens = (s: number) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 28 }, (_, i) => { const a = i / 28 * Math.PI * 2, q = (v: number) => Math.sign(v) * Math.abs(v) ** 0.6; return new T.Vector3(s * 0.19 + q(Math.cos(a)) * 0.148, q(Math.sin(a)) * 0.122, -Math.abs(q(Math.cos(a)) * s > 0 ? q(Math.cos(a)) : 0) * 0.05) }), true), 56, 0.012, 8, true), paint(C.hair))
  const specs = group({ at: [0, 0.035, 0.515] }, lens(-1), lens(1), tube([[-0.045, 0.02, 0], [0, 0.035, 0.015], [0.045, 0.02, 0]], 0.014, C.hair, { ink: false }), ...[-1, 1].map((s) => tube([[s * 0.335, 0.05, -0.05], [s * 0.41, 0.05, -0.2], [s * 0.45, 0.02, -0.5]], 0.014, C.hair)))
  g.add(skull, ...ears, nose, mouth, ...eyes, ...brows, hair, specs)
  const bob = new Spring(0, 0, 200, 9)
  let blink = 2
  return {
    group: g, bob,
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
export const hood = (o?: Parameters<typeof group>[0], c: string = C.mint) => group(o, ring(0.27, 0.1, c, { at: [0, -0.09, 0], turn: [1.25, 0, 0], size: [1.15, 1, 1] }), ball(0.3, c, { at: [0, -0.08, -0.27], size: [1.15, 0.75, 0.6] }), ...[-1, 1].map((s) => group({}, tube([[s * 0.1, -0.12, 0.33], [s * 0.115, -0.36, 0.39]], 0.013, C.white), ball(0.028, C.orange, { at: [s * 0.115, -0.4, 0.395] }))))
export const shoe = (o: Parameters<typeof group>[0]) => group(o, box(0.27, 0.1, 0.56, C.white, { at: [0, 0.05, 0.1] }, 0.05), ball(0.2, C.orange, { at: [0, 0.17, 0.14], size: [0.66, 0.72, 1.25] }), drum(0.12, 0.13, 0.16, C.white, { at: [0, 0.27, -0.06] }))
export const mug = (o?: Parameters<typeof group>[0]) => group(o, drum(0.17, 0.16, 0.34, C.orange), ring(0.1, 0.03, C.orange, { at: [0.2, 0, 0], turn: [0, 0, -1.57] }, Math.PI), drum(0.14, 0.14, 0.02, '#5b2a10', { at: [0, 0.165, 0], ink: false }))
export { spin }
