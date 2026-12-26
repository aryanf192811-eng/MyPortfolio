// Quiet background music: every song fades in over seconds, fades into the next one, and never starts loud.
import { clip, songs } from '../data/songs'

const LOUD = 0.16, IN = 4, OUT = 2.2 // a sixth of full volume; seconds to rise and to fall
let ctx: AudioContext | undefined, master: GainNode, ear: AnalyserNode, bins: Uint8Array<ArrayBuffer>, live: { gain: GainNode; src: AudioBufferSourceNode; i: number } | undefined, ask = 0
export let song = -1, on = false
let tell = () => {}
export const listen = (f: () => void) => { tell = f }

const open = () => {
  if (ctx) return ctx
  ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = 0; ear = ctx.createAnalyser(); ear.fftSize = 256; ear.smoothingTimeConstant = 0.82; bins = new Uint8Array(ear.frequencyBinCount)
  // Songs are mastered at different levels; the compressor holds a sudden loud part down.
  const calm = ctx.createDynamicsCompressor(); calm.threshold.value = -26; calm.ratio.value = 5; calm.attack.value = 0.01; calm.release.value = 0.4
  calm.connect(ear); ear.connect(master); master.connect(ctx.destination); (ctx as AudioContext & { into?: AudioNode }).into = calm
  document.addEventListener('visibilitychange', () => { if (on) document.hidden ? fade(0, 0.5) : fade(LOUD, IN) })
  return ctx
}
const ramp = (g: AudioParam, to: number, s: number) => { const t = ctx!.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + s) }
let nap = 0
const fade = (to: number, s: number) => { clearTimeout(nap); if (to) void ctx!.resume(); ramp(master.gain, to, s); if (!to) nap = window.setTimeout(() => ctx!.suspend(), s * 1000 + 80) }

const had = new Map<number, Promise<AudioBuffer>>()
const load = (i: number) => { let b = had.get(i); if (!b) { b = fetch(clip(songs[i])).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer() }).then((a) => ctx!.decodeAudioData(a)); b.catch(() => had.delete(i)); had.set(i, b); if (had.size > 4) had.delete(had.keys().next().value!) } return b }
const after = (i: number) => { do i = (i + 1) % songs.length; while (!songs[i][3]); return i }

export const play = async (i: number, tries = 0): Promise<void> => {
  const id = ++ask; song = i; tell()
  if (!on) return
  try {
    const buf = await load(i); if (id !== ask || !on) return
    const c = ctx!, t = c.currentTime, src = c.createBufferSource(), gain = c.createGain(), old = live
    if (old) { ramp(old.gain.gain, 0, OUT); old.src.onended = null; old.src.stop(t + OUT + 0.1) }
    src.buffer = buf; src.connect(gain); gain.connect((c as AudioContext & { into?: AudioNode }).into!)
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(1, t + OUT); gain.gain.setValueAtTime(1, t + buf.duration - OUT); gain.gain.linearRampToValueAtTime(0, t + buf.duration)
    src.onended = () => { live = undefined; if (on) void play(after(i)) }; src.start(); live = { gain, src, i }
  } catch { if (id === ask && tries < 3) return play(after(i), tries + 1) } // a clip Apple has moved: try the next
}
// True once the browser lets us make a sound. Most browsers wait for a tap or a key first.
export const start = async (i: number) => {
  if (on) return true
  const c = open(); void c.resume(); await new Promise((r) => setTimeout(r, 60))
  if (c.state !== 'running') return false
  on = true; fade(LOUD, IN); if (live?.i === i && song === i) tell(); else void play(i); return true
}
export const stop = () => { if (!on) return; on = false; ask++; fade(0, 0.7); tell() }
// Eight bands, low to high, 0 to 1
export const bands = (out: number[]) => { if (!on || !live) return out.fill(0); ear.getByteFrequencyData(bins); for (let i = 0; i < 8; i++) { const a = Math.floor(1.7 ** i), b = Math.max(a + 1, Math.floor(1.7 ** (i + 1))); let s = 0; for (let k = a; k < b; k++) s += bins[k]; out[i] = Math.min(1, s / (b - a) / 210) } return out }
