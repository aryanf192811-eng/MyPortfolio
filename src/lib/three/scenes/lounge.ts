// Home page: on the beanbag with a laptop, a lamp that really switches off, a shelf you can knock about.
import { ball, box, drum, group, light, paint, shadow, spin, tube, C, T, Spring, solid, type Built } from '../kit'
import { head, hood, shoe } from '../person'

export default function (): Built {
  const root = group({ at: [0, -1.45, 0] })
  const squash = new Spring(1, 1, 210, 9), lamp = new Spring(1, 1, 60, 14), swing = new Spring(0, 0, 26, 1.1), lid = new Spring(0.28, 0.28, 120, 12), plant = new Spring(0, 0, 90, 4)

  // Beanbag
  const bag = group({ at: [0.74, 0, -0.42] }, spin([[0, 0.02], [0.95, 0.03], [1.26, 0.3], [1.22, 0.72], [0.95, 1.2], [0.6, 1.72], [0.28, 2.05], [0, 2.1]], C.orange, { size: [1, 1, 0.92], turn: [0, 0, -0.16] }), ball(0.12, C.deep, { at: [0.35, 2.05, 0] }))
  for (const a of [-0.5, 0.35, 1.2]) bag.add(tube([[Math.sin(a) * 1.22, 0.32, Math.cos(a) * 1.13], [Math.sin(a) * 1.08 + 0.06, 1, Math.cos(a) * 0.98], [Math.sin(a) * 0.6 + 0.22, 1.72, Math.cos(a) * 0.55]], 0.012, C.deep))

  // Person, sitting back, facing a little to the left
  const face = head(), you = group({ at: [0.12, 0.62, 0.42], turn: [0, -0.5, 0] })
  const body = spin([[0, 0], [0.42, 0.02], [0.5, 0.3], [0.5, 0.72], [0.4, 1.0], [0.17, 1.13], [0, 1.14]], C.hoodie, { turn: [-0.24, 0, 0], size: [1, 1, 0.74] })
  face.group.position.set(0, 1.62, -0.2); face.group.scale.setScalar(0.92)
  const neck = drum(0.15, 0.17, 0.3, C.skin, { at: [0, 1.17, -0.27] })
  const legs = [-1, 1].map((s) => tube([[s * 0.22, 0.12, 0.1], [s * 0.3, 0.42, 0.75], [s * 0.32, 0.34, 1.05], [s * 0.3, -0.22, 1.28]], 0.19, C.stone))
  const feet = [-1, 1].map((s) => shoe({ at: [s * 0.32, -0.62, 1.34], turn: [0, s * 0.18, 0] }))
  const arm = (s: number) => group({}, tube([[s * 0.45, 0.9, -0.2], [s * 0.66, 0.6, 0.02]], 0.165, C.hoodie), tube([[s * 0.66, 0.58, 0.04], [s * 0.62, 0.5, 0.3], [s * 0.38, 0.6, 0.55]], 0.125, C.hoodie), ball(0.12, C.skin, { at: [s * 0.27, 0.64, 0.66], size: [1, 0.7, 1.1] }))
  const arms = [arm(-1), arm(1)]

  // Laptop on the knees, screen towards the face
  const cover = group({ at: [0, 0.03, 0.27] }, box(0.95, 0.64, 0.045, C.white, { at: [0, 0.32, 0] }, 0.05), drum(0.075, 0.075, 0.02, C.orange, { at: [0, 0.33, 0.03], turn: [Math.PI / 2, 0, 0], ink: false }))
  const laptop = group({ at: [0, 0.6, 0.82], turn: [0.06, 0, 0] }, box(0.95, 0.05, 0.62, C.white, {}, 0.025), box(0.8, 0.02, 0.32, C.black, { at: [0, 0.025, -0.02], ink: false }, 0.01), cover)
  you.add(body, hood({ at: [0, 1.13, -0.24], turn: [-0.1, 0, 0] }), neck, face.group, ...legs, ...feet, ...arms, laptop)

  // Lamp
  const bulbMat = paint(C.glow, { glow: 1, flat: 1 })
  const shade = group({ at: [0, -1.35, 0] }, spin([[0.06, 0.42], [0.14, 0.36], [0.3, 0.26], [0.54, 0.02], [0.56, 0]], C.white), drum(0.07, 0.07, 0.12, C.black, { at: [0, 0.44, 0] }), ball(0.15, C.glow, { at: [0, 0, 0], mat: bulbMat }))
  const hang = group({ at: [-1.25, 4.15, 0.1] }, tube([[0, 0, 0], [0, -0.9, 0]], 0.014, C.ink), shade)
  const beam = new T.Mesh(new T.ConeGeometry(0.95, 2.3, 40, 1, true).translate(0, -1.15, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { lamp: light }, vertexShader: 'varying float y; void main(){ y = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float lamp; varying float y; void main(){ gl_FragColor = vec4(1.0, 0.72, 0.36, (1.0 - y / -2.3) * 0.24 * lamp); }' }))
  beam.raycast = () => {}; shade.add(beam)

  // Shelf
  const books = [[0.1, 0.62, C.white], [0.12, 0.7, C.black], [0.1, 0.58, C.white], [0.13, 0.66, C.orange]].map(([w, h, c], i) => { const b = group({ at: [-0.62 + i * 0.145, 0.05, 0] }, box(w as number, h as number, 0.4, c as string, { at: [0, (h as number) / 2, 0] }, 0.02)); return { b, s: new Spring(i === 3 ? -0.16 : 0, i === 3 ? -0.16 : 0, 80, 5) } })
  const leaves = group({ at: [0.45, 0.38, 0] })
  for (const [z, h] of [[-0.7, 0.42], [-0.25, 0.62], [0.2, 0.7], [0.65, 0.46]]) leaves.add(group({ turn: [0, 0, -z] }, tube([[0, 0, 0], [0, h * 0.6, 0]], 0.012, C.ink), ball(0.13, C.leaf, { at: [0, h, 0], size: [0.7, 1.35, 0.35] })))
  const shelf = group({ at: [1.72, 3.05, -0.5] }, box(1.75, 0.09, 0.55, C.white, {}, 0.03), ...books.map((x) => x.b), group({ at: [0.45, 0.22, 0] }, drum(0.22, 0.15, 0.34, C.orange)), leaves)

  const ground = tube([[-2.5, 0, 0.3], [2.6, 0, 0.3]], 0.012, C.ink)
  root.add(shadow(2.35, 1.35, { at: [0.35, -0.005, 0.35] }), ground, bag, you, hang, shelf)

  const sit = you.position.y
  return {
    root, eye: [-0.6, 1.0, 11.6], aim: [0.16, 0.55, 0], fov: 27, yaw: 0.5, pitch: 0.22,
    cheer: () => { face.bob.hit(1.6); squash.hit(-0.8) },
    springs: [squash, lamp, swing, lid, plant, ...books.map((x) => x.s)],
    toys: [
      { on: bag, say: ['Easy. We’re very close, this beanbag and I.', 'It took me ten minutes to get comfortable.', 'Getting up from here is my cardio.'], poke: () => { squash.hit(-2.6); face.bob.hit(1.2) }, hover: (o) => o && squash.hit(-1) },
      { on: face.group, say: ['Hey! Personal space.', 'Do that properly: press “Slap me”.', 'Careful, there are ideas in there. Two, maybe.'], poke: () => face.bob.hit(3.4), hover: (o) => o && face.bob.hit(1.5) },
      { on: hang, say: ['I was reading that.', 'Romantic. But I have work to do.', 'You pay the electricity bill, then.'], poke: () => { lamp.to = lamp.to ? 0 : 1; swing.hit(1.3) }, hover: (o) => o && swing.hit(0.35) },
      { on: laptop, say: ['I hadn’t saved!', 'It’s not what it looks like. It’s a spreadsheet.', 'Close it again and I’ll call it a holiday.'], poke: () => { lid.to = lid.to > 1 ? 0.28 : -1.35 + 2.9 }, hover: (o) => o && lid.hit(2.4) },
      { on: shelf, say: ['Those were in order.', 'The plant did nothing to you.', 'I’ve read almost one of those.'], poke: () => { plant.hit(3); books.forEach((x, i) => x.s.hit((i % 2 ? 1 : -1) * (1.5 + i * 0.4))) }, hover: (o) => o && plant.hit(1) },
      { on: you, say: ['That tickles.', 'I’m working. Look how hard I’m sitting.', 'Yes? Hello? I’m on a deadline.'], poke: () => { squash.hit(-1.4); face.bob.hit(-2) }, hover: (o) => o && squash.hit(-0.7) },
    ],
    tick(t, dt, l) {
      const q = squash.step(dt); bag.scale.set(1 + (1 - q) * 0.5, q, 1 + (1 - q) * 0.5); you.position.y = sit * (0.35 + 0.65 * q) + Math.sin(t * 1.6) * 0.008
      light.value = Math.min(1, Math.max(0, lamp.step(dt))); bulbMat.uniforms.c.value.setStyle(light.value > 0.5 ? C.glow : '#8d877f', T.LinearSRGBColorSpace)
      hang.rotation.z = swing.step(dt) + Math.sin(t * 0.9) * 0.015
      cover.rotation.x = lid.step(dt)
      leaves.rotation.z = plant.step(dt) + Math.sin(t * 1.1) * 0.03
      books.forEach((x) => (x.b.rotation.z = x.s.step(dt)))
      arms.forEach((a, i) => (a.position.y = Math.max(0, Math.sin(t * 9 + i * 2.2)) * 0.012))
      face.look(t, dt, l, [0.18, 0.16])
    },
  }
}
