// Ink and paint. Flat three-tone paint plus a constant-width black outline, so real 3D looks hand drawn.
import * as T from 'three'
import type { Fx } from './fx'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export const C = { white: '#ffffff', paper: '#fff4ea', orange: '#f47a2a', deep: '#c9520e', black: '#12403d', hair: '#0c2422', ink: '#082624', skin: '#fbdcc6', grey: '#d9d2cc', peach: '#ffd9bd', mint: '#a5dccb', leaf: '#4f9a63', glow: '#ffe08a', hoodie: '#30373a', string: '#7d888b', stone: '#d8cbb8' }

// Shared by every material: 1 = lamp on, 0 = lamp off.
export const light = { value: 1 }
export const res = { value: new T.Vector2(1, 1) }

const paintV = 'varying vec3 vN; varying vec2 vUv; void main(){ vN = normalize(mat3(modelMatrix) * normal); vUv = uv; vec4 p = vec4(position, 1.0);\n#ifdef USE_INSTANCING\np = instanceMatrix * p;\n#endif\ngl_Position = projectionMatrix * modelViewMatrix * p; }'
const paintF = `uniform vec3 c; uniform float lamp; uniform float glow; uniform float flat_; varying vec3 vN; varying vec2 vUv;
#ifdef PIC
uniform sampler2D pic;
#endif
void main(){
  float d = dot(normalize(vN), normalize(vec3(-0.45, 0.85, 0.6)));
  float tone = d > 0.28 ? 1.0 : d > -0.35 ? 0.9 : 0.78;
  vec3 k = c;
#ifdef PIC
  k = texture2D(pic, vUv).rgb; tone = 1.0;
#endif
  k *= mix(mix(vec3(0.42, 0.66, 0.62), vec3(1.0), tone), vec3(1.0), flat_);
  vec3 night = k * vec3(0.34, 0.32, 0.5);
  gl_FragColor = vec4(mix(mix(night, k, lamp), k, glow), 1.0);
}`
export const paint = (color: string, o: { glow?: number; flat?: number; pic?: T.Texture } = {}) => new T.ShaderMaterial({
  vertexShader: paintV, fragmentShader: paintF, side: T.DoubleSide, defines: o.pic ? { PIC: '' } : {},
  uniforms: { c: { value: new T.Color().setStyle(color, T.LinearSRGBColorSpace) }, lamp: light, glow: { value: o.glow ?? 0 }, flat_: { value: o.flat ?? 0 }, ...(o.pic ? { pic: { value: o.pic } } : {}) },
})
const inkMat = new T.ShaderMaterial({
  side: T.BackSide, uniforms: { res, w: { value: 2.2 }, c: { value: new T.Color().setStyle(C.ink, T.LinearSRGBColorSpace) } },
  vertexShader: 'uniform vec2 res; uniform float w; void main(){ vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(mat3(projectionMatrix) * normalMatrix * normal); p.xy += normalize(n.xy + 1e-5) * w * 2.0 / res * p.w; gl_Position = p; }',
  fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0); }',
})
const cache = new Map<string, T.ShaderMaterial>()
const mat = (c: string) => cache.get(c) ?? cache.set(c, paint(c)).get(c)!

type V = [number, number, number]
export type Opt = { at?: V; turn?: V; size?: V; ink?: boolean; mat?: T.Material }
export const put = <O extends T.Object3D>(o: O, { at, turn, size }: Opt = {}) => { if (at) o.position.set(...at); if (turn) o.rotation.set(...turn); if (size) o.scale.set(...size); return o }
export const solid = (g: T.BufferGeometry, c: string, o: Opt = {}) => {
  const m = new T.Mesh(g, o.mat ?? mat(c))
  if (o.ink !== false) { const i = new T.Mesh(g, inkMat); i.raycast = () => {}; m.add(i) }
  return put(m, o)
}
export const group = (o: Opt = {}, ...kids: T.Object3D[]) => { const g = new T.Group(); if (kids.length) g.add(...kids); return put(g, o) }

// Shapes
export const ball = (r: number, c: string, o?: Opt) => solid(new T.SphereGeometry(r, 28, 20), c, o)
export const box = (w: number, h: number, d: number, c: string, o?: Opt, r = 0.06) => solid(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c, o)
export const drum = (r1: number, r2: number, h: number, c: string, o?: Opt) => { // a cylinder with soft edges, so its outline has no gaps
  const e = Math.min(0.05, h / 3, Math.max(r1, r2) / 3)
  return solid(new T.LatheGeometry([[0, -h / 2], [Math.max(r2 - e, 0), -h / 2], [r2, -h / 2 + e], [r1, h / 2 - e], [Math.max(r1 - e, 0), h / 2], [0, h / 2]].map(([x, y]) => new T.Vector2(x, y)), 32), c, o)
}
export const spin = (pts: [number, number][], c: string, o?: Opt) => solid(new T.LatheGeometry(new T.SplineCurve(pts.map(([x, y]) => new T.Vector2(x, y))).getPoints(28), 36), c, o)
export const tube = (pts: V[], r: number, c: string, o?: Opt) => { // a bent limb or cable with round ends
  const curve = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p)))
  const g = group(o, solid(new T.TubeGeometry(curve, 24, r, 14), c))
  for (const p of [pts[0], pts.at(-1)!]) g.add(ball(r * 0.995, c, { at: p, ink: true }))
  return g
}
export const ring = (r: number, t: number, c: string, o?: Opt, arc = Math.PI * 2) => solid(new T.TorusGeometry(r, t, 12, 36, arc), c, o)
export const slab = (pts: [number, number][], depth: number, c: string, o?: Opt) => { // any outline, given thickness
  const s = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)))
  const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }); g.translate(0, 0, -depth / 2)
  return solid(g, c, o)
}
export const shadow = (w: number, d: number, o?: Opt) => put(new T.Mesh(new T.CircleGeometry(1, 40).scale(w, d, 1).rotateX(-Math.PI / 2), paint('#d9efe7', { flat: 1 })), o)
export const picture = (url: string) => { const t = new T.TextureLoader().load(url, () => dispatchEvent(new Event('three:paint'))); t.colorSpace = T.NoColorSpace; t.anisotropy = 8; return t }
export const screen = (w: number, h: number, url: string, o?: Opt) => put(new T.Mesh(new T.PlaneGeometry(w, h), paint('#fff', { pic: picture(url), glow: 1 })), o)

// Springs: everything you poke wobbles back.
export class Spring {
  v = 0
  constructor(public x = 0, public to = x, public k = 170, public d = 11) {}
  step(dt: number) { this.v += ((this.to - this.x) * this.k - this.v * this.d) * dt; this.x += this.v * dt; return this.x }
  get moving() { return Math.abs(this.v) > 0.002 || Math.abs(this.to - this.x) > 0.002 }
  hit(f: number) { this.v += f }
}
export type Look = { x: number; y: number } // where the pointer is, -1 to 1, seen from the scene
export type Built = {
  root: T.Object3D
  eye?: V; aim?: V; fov?: number; yaw?: number; pitch?: number // camera, and how far it turns
  tick?: (t: number, dt: number, look: Look, touch: (o: T.Object3D) => T.Vector3 | null) => void // touch: where the pointer meets the floor of o
  shoot?: (cam: T.PerspectiveCamera, w: number, h: number) => void // a scene that moves its own camera
  toys?: { on: T.Object3D; say?: string[]; poke: (fx: Fx, at: T.Vector3) => void; hover?: (over: boolean) => void }[]
  springs?: Spring[]
  key?: (k: string, fx: Fx) => string | void // typing while this scene is on screen; may return something to say
  hint?: string
  cheer?: () => void
  parts?: { s: Spring; g: T.Object3D }[]
}
export { T }
