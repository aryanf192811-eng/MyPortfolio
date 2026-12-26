// Confetti and little notes, shared by every scene and game.
import * as T from 'three'
import { C } from './kit'
import slaps from '../../assets/slap.mp3?url'

const N = 90, up = new T.Object3D(), hue = new T.Color()
type Bit = { p: T.Vector3; v: T.Vector3; life: number; size: number; spin: number }
export class Fx {
  private mesh?: T.InstancedMesh
  private bits: Bit[] = []
  private next = 0
  alive = false
  constructor(private scene: T.Scene, private quiet: boolean) {}
  burst(at: T.Vector3, n = 12, colors: string[] = [C.orange, C.mint, C.glow, C.black], power = 1, size = 1) {
    if (this.quiet) return
    if (!this.mesh) {
      this.mesh = new T.InstancedMesh(new T.BoxGeometry(0.11, 0.11, 0.03), new T.ShaderMaterial({ side: T.DoubleSide, vertexShader: 'varying vec3 k; void main(){ k = instanceColor; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec3 k; void main(){ gl_FragColor = vec4(k, 1.0); }' }), N)
      this.mesh.frustumCulled = false; this.mesh.raycast = () => {}
      up.scale.setScalar(0); up.updateMatrix()
      for (let i = 0; i < N; i++) { this.bits.push({ p: new T.Vector3(), v: new T.Vector3(), life: 0, size: 0, spin: 0 }); this.mesh.setMatrixAt(i, up.matrix); this.mesh.setColorAt(i, hue) }
      this.scene.add(this.mesh)
    }
    for (let i = 0; i < n; i++) {
      const k = this.next++ % N, b = this.bits[k], a = Math.random() * Math.PI * 2, f = (0.8 + Math.random() * 1.8) * power
      b.p.copy(at); b.v.set(Math.cos(a) * f, Math.abs(Math.sin(a)) * f * 1.2 + 1.2 * power, 0.5 + Math.random()); b.life = 0.7 + Math.random() * 0.6; b.size = (0.6 + Math.random() * 0.8) * size; b.spin = Math.random() * 9
      this.mesh.setColorAt(k, hue.setStyle(colors[i % colors.length], T.LinearSRGBColorSpace))
    }
    this.mesh.instanceColor!.needsUpdate = true; this.alive = true
  }
  step(dt: number) {
    if (!this.alive) return
    this.alive = false
    this.bits.forEach((b, i) => {
      if (b.life <= 0) return
      b.life -= dt; b.v.y -= 6.5 * dt; b.p.addScaledVector(b.v, dt); this.alive = true
      up.position.copy(b.p); up.rotation.set(b.life * b.spin, b.life * 7, b.spin); up.scale.setScalar(Math.max(0, Math.min(1, b.life * 3)) * b.size); up.updateMatrix(); this.mesh!.setMatrixAt(i, up.matrix)
    })
    this.mesh!.instanceMatrix.needsUpdate = true
  }
}

// Remembered between visits, and harmless where storage is blocked.
export const memory = { get: (k: string) => { try { return localStorage.getItem(k) } catch { return null } }, set: (k: string, v: string) => { try { localStorage.setItem(k, v) } catch {} } }

// Sound is off until somebody asks for it. Only “Slap me” counts as asking.
export const sound = { on: memory.get('sound') === '1' }
let audio: AudioContext | undefined
export const note = (step: number, long = 0.22) => { // a pentatonic scale, so no two notes can clash
  if (!sound.on) return
  audio ??= new AudioContext(); audio.resume()
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime, s = Math.max(-5, Math.min(19, Math.round(step)))
  o.type = 'triangle'; o.frequency.value = 262 * 2 ** (Math.floor(s / 5) + [0, 2, 4, 7, 9][((s % 5) + 5) % 5] / 12)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.13, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + long)
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + long + 0.02)
}
export const thwack = (power: number) => { // a crack of noise that falls in pitch
  if (!sound.on) return
  audio ??= new AudioContext(); audio.resume()
  const long = 0.13, buf = audio.createBuffer(1, audio.sampleRate * long, audio.sampleRate), d = buf.getChannelData(0), t = audio.currentTime
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3
  const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain()
  s.buffer = buf; f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(1500 + power * 900, t); f.frequency.exponentialRampToValueAtTime(320, t + long); g.gain.value = 0.25 + Math.min(1, power) * 0.25
  s.connect(f).connect(g).connect(audio.destination); s.start(t)
}

// Real recordings (CC0), all in one small file: three slaps, ten yells by one man, mild to loud, then three long groans. [start, length] in seconds.
const cuts = [[0.1, 0.34], [0.54, 0.314], [0.954, 0.314], [1.368, 0.276], [1.744, 0.308], [2.152, 0.367], [2.619, 0.441], [3.16, 0.452], [3.711, 0.58], [4.391, 0.505], [4.996, 0.568], [5.665, 0.572], [6.336, 0.659], [7.096, 0.862], [8.057, 1.014], [9.171, 0.999]]
let reel: AudioBuffer | undefined, film: MediaStreamAudioDestinationNode | undefined, getting = false, lastCut = -1, spoke = 0, hits = 0, busy = 0, mouthful: GainNode | undefined
export const warm = async () => { // fetched only once somebody is about to hear it
  if ((!sound.on && !film) || reel || getting) return
  getting = true; audio ??= new AudioContext(); audio.resume()
  try { reel = await audio.decodeAudioData(await (await fetch(slaps)).arrayBuffer()) } catch { getting = false }
}
const cut = (i: number, loud: number, speed: number, wait = 0) => {
  const s = audio!.createBufferSource(), g = audio!.createGain(); s.buffer = reel!; s.playbackRate.value = speed; g.gain.value = loud
  s.connect(g); if (sound.on) g.connect(audio!.destination); if (film) g.connect(film); s.start(audio!.currentTime + wait, cuts[i][0], cuts[i][1]); return g
}
export const smack = (power: number, anger: number, hushed = false) => { // anger: 0 to 1, how far the streak has gone
  if (!sound.on && !film) return
  if (!reel) { warm(); return thwack(power) }
  cut(Math.floor(Math.random() * 3), 0.45 + Math.min(1, power) * 0.35, 0.92 + Math.random() * 0.2)
  const now = audio!.currentTime
  if (now - spoke < 0.24 || now < busy) return // one mouth: very fast slaps don't stack up voices, and a groan is never interrupted
  if (++hits % 6 === 0) return groan(hushed ? 0.25 : 0.7)
  mouthful?.gain.setTargetAtTime(0, now, 0.015)
  let i; do i = 3 + Math.min(9, Math.floor(anger * 6 + Math.random() * 4)); while (i === lastCut)
  lastCut = i; spoke = now; mouthful = cut(i, hushed ? 0.22 : 0.6, (hushed ? 0.9 : 0.95) + Math.random() * 0.1, 0.045)
}
// The slaps, on a track for the video. Nothing is played aloud if the visitor has the sound off.
export const tape = () => { audio ??= new AudioContext(); audio.resume(); film = audio.createMediaStreamDestination(); warm(); const { stream } = film; return { stream, stop: () => { film = undefined } } }

// Badges, kept in this browser. `fresh` holds the ones won since the last game ended.
export const fresh: string[] = []
export const award = (id: string) => { const have = (memory.get('badges') ?? '').split(' ').filter(Boolean); if (have.includes(id)) return; memory.set('badges', [...have, id].join(' ')); fresh.push(id); dispatchEvent(new Event('badges')) }
// The long “ooohhh”. Every sixth voice, and once more when it is all over.
export const groan = (loud = 0.7) => { if (!reel || (!sound.on && !film)) return; const i = 13 + Math.floor(Math.random() * 3), now = audio!.currentTime; mouthful?.gain.setTargetAtTime(0, now, 0.015); mouthful = cut(i, loud, 0.94 + Math.random() * 0.12, 0.05); spoke = now; busy = now + cuts[i][1] * 0.8 }
