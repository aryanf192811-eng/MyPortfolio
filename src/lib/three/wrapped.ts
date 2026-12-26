// The world behind the 2026 Wrapped. One year of GitHub activity, drawn twice:
// as a city skyline that stands in front of the posters, and as a mountain range for the quiet chapters.
import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { days, weeks, FIRST } from '../../data/year'

// One shot for each chapter: where the camera stands and looks, how much of each thing is there (0 to 1), and the light.
export type Shot = { eye: number[]; aim: number[]; tall?: Partial<Shot> } & Partial<Record<(typeof KEYS)[number], number>> & Partial<Record<(typeof HUES)[number], string>> & { sun?: number[] }
const KEYS = ['bars', 'quiet', 'map', 'field', 'night', 'snow', 'disc'] as const
const HUES = ['top', 'haze', 'glow', 'base', 'hot', 'pane', 'floor_'] as const // sky above, sky at the horizon, sunlight; towers, busy towers, windows, ground
const LIGHT = { top: '#8fb8dc', haze: '#e3ecef', glow: '#fff0d8', base: '#0f3835', hot: '#0f3835', pane: '#ffd15c', floor_: '#0f3835' }

const STEP = 2, X = (w: number) => (w - (weeks.length - 1) / 2) * STEP // one week is two metres
const hash = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s) }
const noise = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b }
const ridged = (x: number, z: number) => { let n = 0, amp = 0.55, f = 1, was = 1; for (let i = 0; i < 5; i++) { const r = (1 - Math.abs(noise(x * f + i * 17, z * f + i * 5) * 2 - 1)) ** 1.6; n += amp * r * was; was = 0.4 + 0.6 * r; amp *= 0.52; f *= 2.05 } return n }
const bell = (d: number) => Math.exp(-d * d)
// The height of the range above any week: the busier the week, the higher the summit.
const seen = new Map<number, number>()
const profile = (x: number) => { const had = seen.get(x); if (had !== undefined) return had; let sum = 0, all = 0; for (let w = 0; w < weeks.length; w++) { const k = bell((x - X(w)) / 2.6); sum += k * Math.sqrt(weeks[w]); all += k } const y = all < 1e-4 ? 3 : sum / all; seen.set(x, y); return y }
const roadZ = (x: number) => 9.5 + Math.sin(x * 0.075) * 3.2
const ground = (x: number, z: number) => {
  const near = profile(x) * 0.95 * bell((z + 13) / 8.5) * (0.35 + 0.85 * ridged(x * 0.1, z * 0.11)), far = (6 + 26 * ridged(x * 0.028 + 9, z * 0.034)) * bell((z + 52) / 17)
  const low = 1.7 * noise(x * 0.09, z * 0.09 + 5) + 7 * bell((z - 34) / 7) * noise(x * 0.05 + 3, 2)
  return near + far + low * (1 - 0.92 * bell((z - roadZ(x)) / 3.4)) - 1.2
}

const COMMON = `uniform vec3 top, haze, glow, sun; uniform float quiet, night, map; varying vec3 vP;
float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + 1.), f.x), f.y); }
float fb(vec2 p){ return ns(p) * .5 + ns(p * 2.03 + 7.) * .25 + ns(p * 4.1 + 3.) * .125 + ns(p * 8.3) * .0625; }
vec3 air(vec3 d){ return haze + glow * .13 * pow(max(dot(d, normalize(sun)), 0.), 6.); }
vec3 lit(vec3 c, vec3 n){ float s = max(dot(n, normalize(sun)), 0.), up = n.y * .5 + .5; return c * (mix(haze, top, up) * mix(.62, .95, night) + glow * s * .72 * (1. - night * .75)); }
vec3 mist(vec3 c, float d, float k){ return mix(c, air(normalize(vP - cameraPosition)), 1. - exp(-d * k)); }`

export const world = (canvas: HTMLCanvasElement, given: Shot[], still: boolean) => {
  const small = innerWidth < 820, gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  gl.outputColorSpace = T.LinearSRGBColorSpace; gl.setClearColor(0, 0)
  // A shot that names no light keeps the light of the chapter before it.
  const hue = (c: string) => new T.Color().setStyle(c, T.LinearSRGBColorSpace)
  const first = given.find((s) => s.haze)!
  const film = () => { let was: Record<string, T.Color> = Object.fromEntries(HUES.map((k) => [k, hue(LIGHT[k])])), sunWas = [0.5, 0.55, 0.45]
    for (const k of ['top', 'haze', 'glow'] as const) if (first[k]) was[k] = hue(first[k]!)
    return given.map((g) => { const s = innerWidth < innerHeight ? { ...g, ...g.tall } : g; was = { ...was }; for (const k of HUES) if (s[k]) was[k] = hue(s[k]!); return { ...s, hues: was, sun: (sunWas = s.sun ?? sunWas) } }) }
  let shots = film() // again when a phone is turned
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, 0.1, 500), look = Object.fromEntries(KEYS.map((k) => [k, { value: 0 }])) as Record<(typeof KEYS)[number], { value: number }>, dye = Object.fromEntries(HUES.map((k) => [k, { value: hue(LIGHT[k]) }])) as Record<(typeof HUES)[number], { value: T.Color }>, sun = { value: new T.Vector3() }, time = { value: 0 }, px = { value: 1 }, eq = { value: Array(8).fill(0) as number[] }, act = { value: 0 }, fit = { value: [new T.Vector3(), new T.Vector3()] }
  const mat = (vertexShader: string, fragmentShader: string, o: T.ShaderMaterialParameters = {}) => new T.ShaderMaterial({ vertexShader, fragmentShader: COMMON + fragmentShader, uniforms: { ...look, ...dye, sun, time, px, eq, act, fit }, ...o })
  const add = <O extends T.Object3D>(o: O, order = 0) => { o.frustumCulled = false; o.renderOrder = order; scene.add(o); return o }

  // Sky, with slow cloud and a sun that can be seen
  const sky = add(new T.Mesh(new T.SphereGeometry(300, 32, 20), mat('varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); }', `uniform float time, disc; void main(){ vec3 d = normalize(vP); float h = max(d.y, 0.), s = max(dot(d, normalize(sun)), 0.);
    vec3 c = mix(air(d), top, smoothstep(0., .48, h)); float cl = smoothstep(.42, .78, fb(d.xz / (h + .16) * 1.1 + time * .006) + .05) * smoothstep(.02, .2, h) * (1. - smoothstep(.5, .95, h)); c = mix(c, mix(haze, vec3(1.), .55) + glow * .1 * pow(s, 4.), cl * .75 * (1. - night));
    c += disc * glow * (.6 * smoothstep(.9982, .9987, s) + .2 * pow(s, 120.) + .07 * pow(s, 14.)); gl_FragColor = vec4(c, quiet); }`, { side: T.BackSide, depthWrite: false, transparent: true })), -3)

  // The mountains. Seen from above, they become a trekking map.
  const land = new T.PlaneGeometry(200, 120, small ? 220 : 340, small ? 130 : 200).rotateX(-Math.PI / 2).translate(10, 0, -24), at = land.attributes.position
  for (let i = 0; i < at.count; i++) at.setY(i, ground(at.getX(i), at.getZ(i)))
  land.computeVertexNormals()
  const hills = add(new T.Mesh(land, mat('uniform float quiet, map; varying vec3 vN; varying vec3 vP; varying float vY; void main(){ vN = normal; vec3 p = position; vY = p.y; p.y = mix(-1.2, p.y, max(quiet, map)); vP = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }', `varying vec3 vN; varying float vY;
    void main(){ float d = distance(vP, cameraPosition), e = .35; vec2 q = vP.xz * .9; float b = fb(q * 1.6);
      vec3 n = normalize(normalize(vN) + vec3(b - fb(q * 1.6 + vec2(e, 0.)), 0., b - fb(q * 1.6 + vec2(0., e))) * 1.7 * exp(-d * .012));
      float y = vY + (b - .45) * 2.2, steep = 1. - n.y; vec3 grass = mix(vec3(.36,.47,.27), vec3(.50,.56,.33), b * 1.3), rock = mix(vec3(.40,.40,.43), vec3(.58,.56,.55), b);
      vec3 c = mix(grass, rock, clamp(smoothstep(2.2, 5.2, y) + smoothstep(.28, .5, steep) * .8, 0., 1.)); c = mix(c, vec3(.95,.97,1.), smoothstep(6.2, 8.4, y - steep * 4.5) * smoothstep(.72, .5, steep));
      float r = abs(vP.z - (9.5 + sin(vP.x * .075) * 3.2)); c = mix(c, vec3(.30,.31,.34), 1. - smoothstep(1.05, 1.25, r)); c = mix(c, vec3(.97,.90,.70), (1. - smoothstep(.05, .09, r)) * step(.45, fract(vP.x * .22)));
      c = lit(c, n); c = mist(c, d, .0115); c = mix(c, air(normalize(vP - cameraPosition)), .5 * exp(-max(vP.y, 0.) * .35) * smoothstep(18., 70., d));
      float h = vY * 1.25, w = fwidth(h), l = 1. - smoothstep(0., w * 1.25, abs(fract(h - .5) - .5)), five = 1. - smoothstep(0., w * .42, abs(fract(h / 5. - .5) - .5)), shade = .86 + .22 * max(dot(normalize(vN), normalize(vec3(-.5,.7,-.4))), 0.);
      vec3 m = mix(vec3(.80,.87,.72), vec3(.975,.945,.875), smoothstep(-.4, 3.2, vY)) * shade; m = mix(m, vec3(1.), smoothstep(8., 13., vY) * .7); m = mix(m, vec3(.71,.47,.28), max(l * .5, five * .85)); m = mix(m, vec3(.90,.36,.10), (1. - smoothstep(.17, .24, r)) * step(.35, fract(vP.x * .45)));
      float k = quiet / max(quiet + map, .001); gl_FragColor = vec4(mix(m, c, k), smoothstep(0., .5, max(quiet, map))); }`, { transparent: true })), -2)

  // The city: one tower for each day
  const n = days.length, tint = 'uniform vec3 base, hot, pane, floor_;'
  const slab = add(new T.Mesh(new T.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), mat('varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }', `${tint} uniform float bars; void main(){ gl_FragColor = vec4(floor_, smoothstep(.0, .5, bars) * (1. - smoothstep(0., .5, quiet))); }`, { transparent: true, depthWrite: false })), -1)
  const city = add(new T.InstancedMesh(new T.BoxGeometry(1.5, 1, 1.5).translate(0, 0.5, 0), mat(`uniform float bars, eq[8]; attribute float tall; attribute float at_; varying float vH; varying float vT; varying float vI; varying vec2 vU; varying vec3 vN; varying vec3 vP;
    void main(){ float g = clamp(bars * 1.7 - at_ * .7, 0., 1.); g = 1. - pow(1. - g, 3.); int b = int(mod(floor(at_ * 40.), 8.)); vT = tall * g * (1. + .42 * eq[b]); vH = position.y; vI = at_; vU = uv; vN = normal; vec4 p = instanceMatrix * vec4(position, 1.); p.y = position.y * max(vT, .05 * g) - .01; vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`, `${tint} varying float vH; varying float vT; varying float vI; varying vec2 vU; varying vec3 vN;
    void main(){ vec3 c = mix(base, hot, smoothstep(3.2, 5., vT)); float y = vH * vT; c *= vN.y > .5 ? 1.12 : abs(vN.x) > .5 ? .8 : 1.;
      if (vN.y < .5) { vec2 g = vec2(vU.x * 3., y * 1.35 + .1), f = abs(fract(g) - .5), a = fwidth(g); float on = step(.42, hs(floor(g) + vI * 91.)) * step(floor(g.y), vT * 1.35 - .9); c = mix(c, pane, on * (1. - smoothstep(.24 - a.x, .24 + a.x, f.x)) * (1. - smoothstep(.27 - a.y, .27 + a.y, f.y)) * .92); }
      gl_FragColor = vec4(mix(c, mist(c, distance(vP, cameraPosition), .006), quiet), 1.); }`), n))
  const put = new T.Matrix4(), tall = new Float32Array(n), when = new Float32Array(n)
  days.forEach((d, i) => { const k = i + FIRST; put.makeTranslation(X(Math.floor(k / 7)), 0, ((k % 7) - 3) * STEP); city.setMatrixAt(i, put); tall[i] = Math.sqrt(d) * 0.98; when[i] = i / n })
  city.geometry.setAttribute('tall', new T.InstancedBufferAttribute(tall, 1)); city.geometry.setAttribute('at_', new T.InstancedBufferAttribute(when, 1))

  // Twenty thousand points: stars at night, snow above Tawang, and a field of competitors. Number 461 is ours.
  const N = 20000, WIDE = 160, star = new Float32Array(N * 3), seat = new Float32Array(N * 3), v = new T.Vector3()
  for (let i = 0; i < N; i++) {
    v.set(hash(i, 1) * 2 - 1, hash(i, 2) * 0.95 + 0.04, hash(i, 3) * 2 - 1).normalize().multiplyScalar(220).toArray(star, i * 3)
    seat[i * 3] = ((i % WIDE) - (WIDE - 1) / 2) * 0.8; seat[i * 3 + 1] = 0.1; seat[i * 3 + 2] = 14 - Math.floor(i / WIDE) * 0.8
  }
  const dots = new T.BufferGeometry(); dots.setAttribute('position', new T.BufferAttribute(star, 3)); dots.setAttribute('seat', new T.BufferAttribute(seat, 3)); // Where each point stands when they gather into “461”, then “Top 50”
  const word = (t: string) => { const c = document.createElement('canvas'), W = 700, H = 260, k = c.getContext('2d', { willReadFrequently: true })!; c.width = W; c.height = H; k.font = '800 210px Gabarito, Arial, sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; const wide = Math.min(1, 680 / k.measureText(t).width); k.setTransform(wide, 0, 0, wide, W / 2, H / 2 + 10); k.fillText(t, 0, 0)
    const px_ = k.getImageData(0, 0, W, H).data, ink: number[] = [], out = new Float32Array(N * 3); for (let i = 0; i < W * H; i++) if (px_[i * 4 + 3] > 128) ink.push(i)
    for (let i = 0; i < N; i++) { const at = ink[Math.floor(hash(i, 21) * ink.length)] ?? 0; out[i * 3] = ((at % W) + hash(i, 22)) / W - 0.5; out[i * 3 + 1] = 0.5 * H / W - (Math.floor(at / W) + hash(i, 23)) / W; out[i * 3 + 2] = hash(i, 24) - 0.5 } return new T.BufferAttribute(out, 3) }
  dots.setAttribute('one', word('461')); dots.setAttribute('two', word('Top 50')); dots.setAttribute('no', new T.BufferAttribute(Float32Array.from({ length: N }, (_, i) => i + 1), 1))
  const points = add(new T.Points(dots, mat(`uniform float field, quiet, night, snow, time, px, act; uniform vec3 fit[2]; attribute vec3 seat, one, two; attribute float no; varying vec4 vC; varying vec3 vP;
    void main(){ float me = step(abs(no - 461.), .5), r = fract(sin(no * 12.9898) * 43758.5453), k = smoothstep(0., 1., clamp(field * 1.9 - r * .9, 0., 1.)), fl = step(.001, snow) * (1. - step(.001, field)); vec3 box = vec3(46., 34., 46.), s = fract(position.xyz * .137 + vec3(sin(time * .4 + r * 9.) * .012 + time * .01, -time * (.045 + r * .05), 0.) - cameraPosition / box) * box - box * .5 + cameraPosition;
      vec3 p = mix(mix(position + cameraPosition * vec3(1., 0., 1.), s, fl), seat, k); p.y += sin(k * 3.1416) * 3. + k * (.14 * sin(time * 1.4 + seat.x * .3 + seat.z * .5) + me * 1.3); vP = p; vec4 e = viewMatrix * vec4(p, 1.);
      float m1 = smoothstep(0., 1., clamp(act * 1.7 - r * .7, 0., 1.)) * step(.5, field), m2 = smoothstep(0., 1., clamp((act - 1.) * 1.7 - r * .7, 0., 1.)); vec3 A = vec3(one.xy * fit[0].x + vec2(0., fit[0].y), -40. + one.z * 2.4), B = vec3(two.xy * fit[1].x + vec2(0., fit[1].y), -40. + two.z * 2.4); float sway = sin(time * .7) * .16;
      A.z += one.x * fit[0].x * sway; B.z += two.x * fit[1].x * sway; vec3 fly = normalize(vec3(r - .5, fract(r * 7.) - .5, fract(r * 13.) - .5) + .001) * 15.; vec3 g = mix(A, B, m2) + fly * sin(m2 * 3.1416); e.xyz = mix(e.xyz, g, m1) + fly * sin(m1 * 3.1416) * .7; gl_Position = projectionMatrix * e; float near = smoothstep(130., 8., -e.z);
      gl_PointSize = px * mix(mix(1.1 + 2.4 * pow(r, 12.), clamp(75. / -e.z, 1.5, 11.), fl), mix(mix(clamp(120. / -e.z, 1.8, 10.), mix(fit[0].z, fit[1].z, m2) * (.85 + .3 * r), m1), 26., me * (1. - m2)), k);
      vC = mix(vec4(1., 1., 1., mix(night * quiet * (.2 + .8 * pow(r, 4.)) * (.8 + .2 * sin(time * 2. + r * 90.)), snow * quiet * step(no, 5000.) * .95, fl)), mix(vec4(1., .95, .87, .3 + .7 * near), vec4(1., .82, .36, 1.), me), k); vC = mix(vC, mix(vec4(1., .58 + .1 * r, .25, 1.), vec4(1., .82 + .1 * r, .36, 1.), max(m2, me)), m1); }`, 'varying vec4 vC; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(vC.rgb, vC.a * smoothstep(.5, .36, d)); }', { transparent: true, depthWrite: false })), 2)

  // Pines, and one cabin with the light on, in the flat valley that October and November left behind
  const lay = 'varying vec3 vP; varying vec3 vN; varying float vR;', count = small ? 800 : 1700, cone = (r: number, h: number, y: number) => new T.ConeGeometry(r, h, 7).translate(0, y, 0)
  const pine = new T.InstancedMesh(mergeGeometries([cone(0.62, 1.15, 0.85), cone(0.47, 1.05, 1.5), cone(0.3, 0.95, 2.15), new T.CylinderGeometry(0.07, 0.09, 0.5, 5).translate(0, 0.15, 0)])!, mat(`uniform float quiet; ${lay} void main(){ vN = normal; vR = fract(instanceMatrix[3].x * 7.13 + instanceMatrix[3].z * 3.7) ; vec4 p = instanceMatrix * vec4(position * smoothstep(.55, 1., quiet), 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`, 'varying vec3 vN; varying float vR; uniform float snow; void main(){ vec3 n = normalize(vN), c = mix(vec3(.13,.27,.20), vec3(.24,.36,.22), vR); c = mix(c, vec3(.95), snow * smoothstep(.2, .6, n.y) * .8); c = lit(c, n) * mix(.72, 1.1, clamp((vP.y + 1.) * .3, 0., 1.)); gl_FragColor = vec4(mist(c, distance(vP, cameraPosition), .0115), 1.); }'), count)
  const HUT = { x: X(43), z: 1.5 }, q = new T.Quaternion(), up = new T.Vector3(0, 1, 0)
  for (let i = 0, k = 0; i < count && k < 40000; k++) {
    const x = hash(k, 7) * 160 - 66, z = hash(k, 8) * 42 - 18, y = ground(x, z); if (y > 4.4 || Math.abs(z - roadZ(x)) < 2.6 || Math.hypot(x - HUT.x, z - HUT.z) < 5 || noise(x * 0.12, z * 0.12) < 0.42) continue
    const s = 0.7 + hash(k, 9) * 0.8; pine.setMatrixAt(i++, put.compose(new T.Vector3(x, y - 0.12, z), q.setFromAxisAngle(up, k), new T.Vector3(s, s * (0.9 + hash(k, 4) * 0.5), s)))
  }
  add(pine)
  const flat = (r: number, g: number, b: number, own = 0) => mat(`${lay} void main(){ vN = mat3(modelMatrix) * normal; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`, `varying vec3 vN; void main(){ vec3 c = vec3(${r},${g},${b}); c = mix(lit(c, normalize(vN)), c, ${own.toFixed(1)}); gl_FragColor = vec4(mix(c, mist(c, distance(vP, cameraPosition), .0115), ${(1 - own * 0.8).toFixed(1)}), 1.); }`, { side: T.DoubleSide })
  const part = (g: T.BufferGeometry, m: T.Material, x: number, y: number, z: number) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); return o }
  const wood = flat(0.55, 0.34, 0.22), trim = flat(0.93, 0.88, 0.8), lamp = flat(1.0, 0.82, 0.42, 1), hut = add(new T.Group()); hut.position.set(HUT.x, ground(HUT.x, HUT.z), HUT.z); hut.rotation.y = 0.35
  const roof = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([-1.95, 1.45, 1.7, 1.95, 1.45, 1.7, 1.95, 3, 0, -1.95, 1.45, 1.7, 1.95, 3, 0, -1.95, 3, 0, -1.95, 1.45, -1.7, 1.95, 3, 0, 1.95, 1.45, -1.7, -1.95, 1.45, -1.7, -1.95, 3, 0, 1.95, 3, 0], 3)), end = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([1.6, 1.6, 1.25, 1.6, 1.6, -1.25, 1.6, 2.85, 0, -1.6, 1.6, -1.25, -1.6, 1.6, 1.25, -1.6, 2.85, 0], 3)); roof.computeVertexNormals(); end.computeVertexNormals()
  hut.add(part(new T.BoxGeometry(3.2, 1.9, 2.5), wood, 0, 0.75, 0), part(end, wood, 0, 0, 0), part(roof, flat(0.72, 0.3, 0.17), 0, 0, 0), part(new T.BoxGeometry(0.36, 1.3, 0.36), flat(0.55, 0.52, 0.5), 0.9, 2.7, -0.5), part(new T.PlaneGeometry(0.62, 1.25), trim, 0, 0.6, 1.26))
  for (const x of [-1, 1]) hut.add(part(new T.PlaneGeometry(0.74, 0.74), trim, x, 0.95, 1.26), part(new T.PlaneGeometry(0.58, 0.58), lamp, x, 0.95, 1.27))

  // The camera
  let w = 0, h = 0, from = 0, here = -1, raf = 0, last = 0, mx = 0, my = 0, sx = 0, sy = 0, forced: number | undefined, turn = 0, sharp = Math.min(devicePixelRatio, small ? 1.75 : 1.5), late = 0
  const eye = new T.Vector3(), aim = new T.Vector3(), a = new T.Vector3(), size = () => { w = innerWidth; h = canvas.clientHeight || innerHeight; px.value = sharp; gl.setPixelRatio(sharp); gl.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 58 : 42; cam.updateProjectionMatrix(); const H = 80 * Math.tan((cam.fov * Math.PI) / 360), W = H * cam.aspect; const y = H * (w < h ? 0.13 : 0.1), a_ = Math.min(W * 1.95, H * 2.3), b_ = Math.min(W * 0.94, H * 1.5); fit.value[0].set(a_, y, Math.max(2.6, (a_ / H) * h * 0.0036)); fit.value[1].set(b_, y, Math.max(2.6, (b_ / H) * h * 0.0055)) }
  const pose = (p: number) => {
    const i = Math.max(0, Math.min(shots.length - 2, Math.floor(p))), t = Math.max(0, Math.min(1, p - i)), k = t * t * (3 - 2 * t), A = shots[i], B = shots[i + 1]
    eye.set(A.eye[0], A.eye[1], A.eye[2]).lerp(a.set(B.eye[0], B.eye[1], B.eye[2]), k); aim.set(A.aim[0], A.aim[1], A.aim[2]).lerp(a.set(B.aim[0], B.aim[1], B.aim[2]), k); sun.value.set(A.sun[0], A.sun[1], A.sun[2]).lerp(a.set(B.sun[0], B.sun[1], B.sun[2]), k)
    for (const key of KEYS) look[key].value = (A[key] ?? 0) * (1 - k) + (B[key] ?? 0) * k
    for (const key of HUES) dye[key].value.lerpColors(A.hues[key], B.hues[key], k)
    if (forced !== undefined) { const f = 1 - Math.min(1, Math.abs(p - Math.round(p)) * 3); look.bars.value += (1 - forced - look.bars.value) * f }
    eye.y = Math.max(eye.y, ground(eye.x, eye.z) * look.quiet.value + 1.2)
    cam.position.set(eye.x + sx * 0.9, eye.y - sy * 0.5, eye.z); cam.lookAt(aim); const l = look
    sky.visible = l.quiet.value > 0.01; hills.visible = l.quiet.value + l.map.value > 0.01; city.visible = slab.visible = l.bars.value > 0.01; pine.visible = hut.visible = l.quiet.value > 0.5; points.visible = l.field.value + l.night.value + l.snow.value > 0.01
    return [sky, hills, city, points].some((o) => o.visible)
  }
  let blank = false
  const draw = (any: boolean) => { if (any || !blank) gl.render(scene, cam); blank = !any }
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.1, (now - last) / 1000), moving = Math.abs(from - here) > 0.002 || Math.abs(turn - act.value) > 0.004 || Math.abs(mx - sx) + Math.abs(my - sy) > 0.01
    if (dt < (moving ? 0.012 : 0.04)) return // full speed only while the camera travels
    if (moving && sharp > 0.8) { late += dt > 0.03 ? 1 : late > 0 ? -0.5 : 0; if (late > 24) { late = 0; sharp *= 0.8; size() } } // a slow device gets fewer pixels, not fewer frames
    last = now; time.value += dt
    act.value += (turn - act.value) * (1 - Math.exp(-dt * 3.2))
    here += (from - here) * (1 - Math.exp(-dt * (6 - 3 * look.quiet.value))) // the quiet chapters turn slowly
    sx += (mx - sx) * Math.min(1, dt * 2.5); sy += (my - sy) * Math.min(1, dt * 2.5); draw(pose(here))
  }
  const run = () => { cancelAnimationFrame(raf); if (!document.hidden && !still) { last = performance.now(); raf = requestAnimationFrame(tick) } }
  size(); addEventListener('resize', () => { if (innerWidth === w && Math.abs(canvas.clientHeight - h) < 2) return; shots = film(); size(); if (still) draw(pose(here)) }); document.addEventListener('visibilitychange', run)
  if (matchMedia('(hover: hover)').matches && !still) addEventListener('pointermove', (e) => { mx = (e.clientX / w) * 2 - 1; my = (e.clientY / h) * 2 - 1 }, { passive: true })
  return {
    go: (p: number) => { from = p; if (here < 0) here = p; if (still && Math.round(p) !== here) { here = Math.round(p); draw(pose(here)) } },
    mix: (k?: number) => { forced = k; if (still) draw(pose(here)) }, // the "two sides" slider
    act: (k: number) => { turn = k }, // the hackathon, in three parts: the field, 461, Top 50
    beat: eq.value, // eight bands of music, written by lib/wrapped.ts
    start: () => { if (still) here = Math.round(here); draw(pose(here)); run() },
  }
}
