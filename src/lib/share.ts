// What happens after a good score: a picture to post, a short video, and a link that dares a friend.
import { clean, dareLink, dayNo, villain } from './dare'
import { tape } from './three/fx'

export type Shot = {
  key: string; score: number; unit: string; game: string; name?: string
  shoot: (name?: string) => HTMLCanvasElement // a fresh still of the game, with this name on the badge
  film?: (name: string, frame: (from: HTMLCanvasElement, x: number, y: number, w: number, h: number) => void) => Promise<void>
}
const INK = '#082624', HOT = '#f47a2a', G = 'Gabarito, Arial, sans-serif'
const fit = (c: CanvasRenderingContext2D, text: string, x: number, y: number, wide: number, px: number) => { do c.font = `800 ${px}px ${G}`; while (c.measureText(text).width > wide && (px -= 3) > 20); c.fillText(text, x, y) }
const panel = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => { c.fillStyle = INK; c.beginPath(); c.roundRect(x, y + 14, w, h, 48); c.fill(); c.fillStyle = '#fffdfb'; c.beginPath(); c.roundRect(x, y, w, h, 48); c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke() }
const picture = (c: CanvasRenderingContext2D, from: HTMLCanvasElement, sx: number, sy: number, sw: number, sh: number, x: number, y: number, w: number, h: number) => { const k = Math.min(w / sw, h / sh); c.drawImage(from, sx, sy, sw, sh, x + (w - sw * k) / 2, y + (h - sh * k), sw * k, sh * k) }

export const openShare = async (s: Shot) => {
  await document.fonts.ready
  const slap = s.key === 'slap', box = document.createElement('dialog'), pic = document.createElement('canvas'), c = pic.getContext('2d')!, row = document.createElement('div'), note = document.createElement('p')
  const button = (text: string, act: (b: HTMLButtonElement) => void, look = 'btn line') => { const b = document.createElement('button'); b.type = 'button'; b.className = look; b.textContent = text; b.addEventListener('click', () => act(b)); return b }
  box.className = 'share'; box.setAttribute('aria-label', 'Share your score'); pic.width = 1080; pic.height = 1350; pic.setAttribute('role', 'img'); note.setAttribute('role', 'status'); row.className = 'row'
  let name = clean(s.name ?? ''), busy = false
  const words = () => slap ? `I slapped ${name || 'him'} ${s.score} times.` : `${s.score} ${s.unit} in “${s.game}”.`
  const link = () => slap ? dareLink(name || villain(), s.score) : `${location.origin}/play/#${s.key}`
  const post = () => slap && name === villain() ? `Slap of the Day #${dayNo()}: ${name}\n🧤${s.score >= 12 ? '🩴' : ''}${s.score >= 30 ? '🐟' : ''}${s.score >= 55 ? '⌨️' : ''} ${s.score} slaps\nYour turn:` : `${words()} Your turn:`

  const draw = () => {
    c.fillStyle = HOT; c.fillRect(0, 0, 1080, 1350); c.fillStyle = INK; c.textAlign = 'center'
    if (slap) { fit(c, `I slapped ${name || 'him'}`, 540, 150, 940, 104); fit(c, `${s.score} times`, 540, 285, 940, 132) } else { fit(c, `${s.score} ${s.unit}`, 540, 170, 940, 150); fit(c, s.game, 540, 280, 940, 72) }
    panel(c, 80, 335, 920, 800); const shot = s.shoot(name || undefined); picture(c, shot, 0, 0, shot.width, shot.height, 100, 350, 880, 782)
    c.fillStyle = INK; fit(c, 'Your turn: ganpatikumar.me/play', 540, 1255, 940, 64)
    pic.setAttribute('aria-label', `Score card: ${words()}`)
  }
  const blob = () => new Promise<Blob>((ok) => pic.toBlob((b) => ok(b!), 'image/png'))
  const save = (b: Blob, file: string) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = file; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
  const send = async (b: Blob, file: string) => { // the phone's own share sheet if it takes files, otherwise a download and the text on the clipboard
    const files = [new File([b], file, { type: b.type })]
    if (navigator.canShare?.({ files }) && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ files, text: `${post()} ${link()}` }) } catch {} return }
    save(b, file); try { await navigator.clipboard.writeText(`${post()} ${link()}`); note.textContent = 'Saved. The text and link are copied too, so just paste.' } catch { note.textContent = 'Saved to your downloads.' }
  }

  // One six-second take. Some browsers accept a format and then record no picture, so the file is checked for a picture track.
  const take = async (type: string) => {
    pic.width = 720; pic.height = 1280; c.fillStyle = HOT; c.fillRect(0, 0, 720, 1280); await new Promise(requestAnimationFrame)
    const stream = pic.captureStream(30), who = name || villain(), began = performance.now(), parts: Blob[] = [], reel = tape()
    reel.stream.getAudioTracks().forEach((t) => stream.addTrack(t))
    try {
      const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 4_000_000 }), done = new Promise<void>((ok) => { rec.onstop = () => ok() }); rec.ondataavailable = (e) => parts.push(e.data); rec.start()
      await s.film!(who, (from, x, y, w, h) => {
        const t = (performance.now() - began) / 1000, end = t > 4.6
        c.fillStyle = HOT; c.fillRect(0, 0, 720, 1280); c.fillStyle = INK; c.textAlign = 'center'; fit(c, 'Today I slapped', 360, 130, 620, 60); fit(c, who, 360, 235, 640, 104)
        panel(c, 40, 300, 640, 620); picture(c, from, x, y, w, h, 52, 312, 616, 604)
        c.fillStyle = INK; fit(c, end ? `${s.score} times.` : String(Math.max(1, Math.round(Math.min(1, t / 4.4) ** 1.6 * s.score))), 360, 1080, 640, end ? 116 : 150); fit(c, end ? 'Your turn: ganpatikumar.me/play' : 'ganpatikumar.me/play', 360, 1190, 640, 44)
      })
      if (rec.state !== 'inactive') rec.stop()
      await done
    } catch { return } finally { reel.stop(); stream.getTracks().forEach((t) => t.stop()) }
    const v = new Blob(parts, { type: type.split(';')[0] })
    return /avcC|hvcC|vpcC|av1C|V_VP|V_AV1/.test(new TextDecoder('latin1').decode(await v.arrayBuffer())) ? v : undefined
  }
  const film = async (b: HTMLButtonElement) => {
    if (busy) return
    const types = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].filter((t) => window.MediaRecorder?.isTypeSupported(t))
    let v: Blob | undefined; busy = true; note.textContent = 'Filming. Six seconds of your best work…'; note.scrollIntoView({ block: 'nearest' })
    for (const type of types) { if ((v = await take(type)) || !box.open) break; note.textContent = 'The camera blinked. One more take…' }
    busy = false; if (!box.open) return
    pic.width = 1080; pic.height = 1350; draw()
    if (!v) return void (note.textContent = 'This browser can’t record video. The picture works, though.')
    const made = v; note.textContent = 'Your video is ready.'; b.replaceWith(button('Send the video', () => send(made, `slap.${made.type.includes('mp4') ? 'mp4' : 'webm'}`), 'btn'))
  }

  const shut = document.createElement('form'), close = document.createElement('button'); shut.method = 'dialog'; close.className = 'close'; close.textContent = 'Close'; shut.append(close)
  const side = document.createElement('div'), h = document.createElement('h2'); h.textContent = slap ? 'Now dare a friend' : 'Show somebody'
  side.append(h)
  if (slap) {
    const lab = document.createElement('label'), f = document.createElement('input'); lab.textContent = 'Whose name goes on the badge?'; f.type = 'text'; f.maxLength = 18; f.value = name; f.autocomplete = 'off'; f.placeholder = 'A friend who can take a joke'
    f.addEventListener('input', () => { name = clean(f.value); if (!busy) draw() }); lab.append(f); side.append(lab)
  }
  row.append(button('Share the picture', async () => busy || send(await blob(), 'score.png'), 'btn'), ...(slap && s.film ? [button('Make a video', film)] : []),
    button('WhatsApp', () => open(`https://wa.me/?text=${encodeURIComponent(`${post()} ${link()}`)}`, '_blank', 'noopener')),
    button('Copy link', async (b) => { try { await navigator.clipboard.writeText(`${post()} ${link()}`); b.textContent = 'Copied' } catch { note.textContent = link() } }))
  side.append(row, note); box.append(shut, pic, side); document.body.append(box); draw(); box.showModal()
  box.addEventListener('click', (e) => { if (e.target === box) box.close() }); box.addEventListener('cancel', (e) => { if (busy) e.preventDefault() }); box.addEventListener('close', () => box.remove())
}
