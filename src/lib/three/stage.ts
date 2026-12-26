// One WebGL canvas draws every 3D scene on the page, each inside its own element.
import { T, Spring, res, type Built, type Look } from './kit'
import { award, fresh, Fx, memory, note, sound, warm } from './fx'
import { badges } from '../../data/badges'
import { dare } from '../dare'
import { scenes } from './scenes'
import type { Game } from './games'

type View = { el: HTMLElement; built?: Built; scene: T.Scene; cam: T.PerspectiveCamera; rx: number; ry: number; vx: number; vy: number; drag: boolean; seen: boolean; look: Look; over: number; box: DOMRect; lift: Spring; fx: Fx; game?: Game; hud?: Hud; turned: number; said?: number; hush?: number; film?: (from: HTMLCanvasElement, x: number, y: number, w: number, h: number) => void }
type Hud = { box: HTMLElement; say: (text: string) => void; idle: () => void }
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

// The games, in the order they pass you on to each other.
const list: Record<string, { name: string; how: string; unit: string; scene?: string }> = {
  slap: { name: 'Slap me', how: 'Bad day? Click my face. Answer the phone. Avoid the cushion.', unit: 'slaps', scene: 'lounge' },
  lounge: { name: 'Squash the bugs', how: 'Click the bugs. 25 seconds.', unit: 'bugs' },
  rocket: { name: 'Fly the rocket', how: 'Move to steer. Catch stars, miss rocks.', unit: 'stars' },
  server: { name: 'Keep the server up', how: 'Push the drawers back in. Four open is an outage.', unit: 'saves' },
  chip: { name: 'Stack the layers', how: 'Click to drop. Stay in the middle.', unit: 'layers' },
  snake: { name: 'Play snake', how: 'It follows your pointer. Don’t bite yourself.', unit: 'apples' },
  cap: { name: 'Juggle the cap', how: 'Click the cap before it lands.', unit: 'throws' },
}
const best = (k: string) => Number(memory.get(`best-${k}`)) || 0

export let drawn = 0 // frames so far; a note about this very file shows it live
export async function start(els: HTMLElement[]) {
  if (els.some((e) => e.dataset.scene?.startsWith('film-'))) Object.assign(scenes, (await import('./scenes/films')).films) // only story pages pay for these
  const canvas = document.createElement('canvas')
  canvas.className = 'gl'; canvas.setAttribute('aria-hidden', 'true')
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  gl.outputColorSpace = T.LinearSRGBColorSpace; gl.setScissorTest(true); gl.setClearColor(0, 0)
  document.body.append(canvas)
  let W = 0, H = 0, raf = 0, last = 0, sharp = Math.min(devicePixelRatio, 2), late = 0, busy = false, awake = 0, combo = 0, poked = 0, typed = -1e4
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 }, ray = new T.Raycaster(), at = new T.Vector2(), plane = new T.Plane(), q = new T.Quaternion()

  const views: View[] = els.map((el) => {
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 0.1, 60)
    scene.add(new T.Group())
    return { el, scene, cam, rx: 0, ry: 0, vx: 0, vy: 0, drag: false, seen: false, look: { x: 0, y: 0 }, over: -1, box: el.getBoundingClientRect(), lift: new Spring(1, 1, 180, 12), fx: new Fx(scene, still), turned: 0 }
  })

  // A scene is built the first time it comes near the screen, one per frame, so a phone never stalls.
  const build = (v: View) => {
    const built = (v.built = scenes[v.el.dataset.scene!](v.el)), [ex, ey, ez] = built.eye ?? [0, 0.4, 7]
    v.cam.fov = built.fov ?? 28; v.cam.position.set(ex, ey, ez); v.cam.lookAt(...(built.aim ?? [0, 0, 0])); v.cam.updateProjectionMatrix()
    v.scene.children[0].add(built.root)
    if (list[v.el.dataset.scene!] || built.hint) v.hud = hud(v)
    const d = v.el.dataset.scene === 'lounge' && dare(); if (d) v.hud!.say(d.beat ? `${d.name} got ${d.beat} slaps. Your turn!` : `Somebody wants ${d.name} slapped.`)
  }

  // Buttons and score, laid over the scene so nothing on the page moves.
  const hud = (v: View): Hud => {
    const mine = Object.keys(list).filter((k) => (list[k].scene ?? k) === v.el.dataset.scene), box = document.createElement('div'), out = document.createElement('p'), row = document.createElement('div')
    box.className = mine.length ? 'hud' : 'hud hint'; out.setAttribute('role', 'status'); box.append(out, row); v.el.append(box)
    box.addEventListener('pointerdown', (e) => e.stopPropagation())
    const button = (text: string, act: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', act); return b }
    const label = () => views.forEach((x) => { const b = x.el.querySelector('.noise'); b?.replaceChildren(sound.on ? 'Sound on' : 'Sound off'); b?.classList.toggle('mute', !sound.on) })
    const noise = button('', () => { sound.on = !sound.on; memory.set('sound', sound.on ? '1' : '0'); label(); warm(); note(5) })
    noise.className = sound.on ? 'noise' : 'noise mute'; noise.textContent = sound.on ? 'Sound on' : 'Sound off'
    const say = (text: string) => { out.textContent = text }
    const idle = () => { say(mine.length ? '' : v.built!.hint!); row.replaceChildren(...mine.map((k) => button(list[k].name, () => play(k))), noise) }
    const play = async (key: string) => {
      const g = list[key], { games } = await import('./games')
      if (v.game) return
      let score = 0, ticket = ''
      fresh.length = 0; if (location.pathname === '/play/') fetch(`/api/scores/?start=${key}`).then((r) => r.json()).then((r) => { ticket = r.ticket ?? '' }).catch(() => {})
      if (key === 'slap' && memory.get('sound') !== '0') sound.on = true // pressing “Slap me” is asking for it; “Sound on” switches it off for good
      const quit = (text: string, over = true) => {
        const old = v.game!; v.scene.remove(old.root); v.game = undefined; v.built!.root.visible = true; v.el.classList.remove('playing'); sound.on = memory.get('sound') === '1'; label(); wake()
        if (!over) return idle()
        for (const b of badges) if (b.game === key && score >= b.min!) award(b.id)
        const won = badges.filter((b) => fresh.includes(b.id)).map((b) => b.name)
        dispatchEvent(new CustomEvent('score', { detail: { game: key, score, ticket } }))
        const was = best(key); if (score > was) memory.set(`best-${key}`, String(score))
        if (score > was && score > 2) { v.fx.burst(new T.Vector3(0, 0.6, 1), 50, undefined, 1.6); [5, 7, 9, 10].forEach((n, i) => setTimeout(() => note(n, 0.35), i * 110)) }
        say(`${won.length ? `New badge: ${won[0]}${won.length > 1 ? ` and ${won.length - 1} more` : ''}! ` : ''}${score} ${score === 1 ? g.unit.slice(0, -1) : g.unit}. ${score > was ? 'A new best! ' : was ? `Your best is ${was}. ` : ''}${text}`)
        const keys = Object.keys(list), next = keys.slice(keys.indexOf(key) + 1).concat(keys).find((k) => k !== key && !best(k)), a = document.createElement('a')
        const share = button('Share', async () => {
          const { openShare } = await import('../share'), stand = (o: Game, on: boolean) => { if (on) v.scene.add(o.root); else v.scene.remove(o.root); v.built!.root.visible = !on || !o.solo }
          openShare({
            key, score, unit: score === 1 ? g.unit.slice(0, -1) : g.unit, game: g.name, name: old.name?.(),
            shoot: (name) => { stand(old, true); old.pose?.(name); const c = grab(v); stand(old, false); draw(performance.now()); return c },
            film: async (name, frame) => {
              v.el.scrollIntoView({ block: 'center', behavior: 'instant' })
              const o = games[key]({ built: v.built!, fx: v.fx, end: () => {}, score: () => {}, on: () => null, hit: () => -1 }); o.act?.(name); stand(o, true); v.game = o; v.film = frame; wake()
              await new Promise((ok) => setTimeout(ok, 6000)); v.film = undefined; v.game = undefined; stand(o, false); wake()
            },
          })
        })
        a.href = next ? `/play/#${next}` : '/hire/'; a.textContent = next ? 'Next game' : 'Hire me?'
        row.replaceChildren(button('Again', () => play(key)), ...(score ? [share] : []), a)
      }
      v.built!.toys?.[v.over]?.hover?.(false); v.over = -1
      v.game = games[key]({
        built: v.built!, fx: v.fx, end: (text) => queueMicrotask(() => v.game && quit(text)), score: (n, text, keep) => { score = n; say(text ?? (keep ? v.hud!.box.firstChild!.textContent!.replace(/^\d+/, String(n)) : String(n))) },
        on: (o, normal) => touch(v, o, normal), hit: (os) => { aim(v); const h = ray.intersectObjects(os, true)[0]?.object; return os.findIndex((o) => { for (let x: T.Object3D | null = h ?? null; x; x = x.parent) if (x === o) return true; return false }) },
      })
      v.scene.add(v.game.root); v.built!.root.visible = !v.game.solo; v.el.classList.add('playing'); const how = v.game.intro ?? g.how; say(matchMedia('(pointer: coarse)').matches ? how.replace('Click', 'Tap').replace('pointer', 'finger') : how); row.replaceChildren(button('Stop', () => v.game && (v.game.stop && score ? v.game.stop() : quit('', false))), noise, ...(v.game.tools ?? [])); label()
      ;(document.activeElement as HTMLElement | null)?.blur(); wake()
    }
    const h = { box, say, idle }; idle(); return h
  }

  // One sharp still of a scene, 900 pixels wide, taken off screen between two frames.
  const grab = (v: View) => {
    const w = 900, h = Math.round(w / v.cam.aspect), c = document.createElement('canvas'); c.width = w; c.height = h
    gl.setPixelRatio(1); gl.setSize(w, h, false); gl.setViewport(0, 0, w, h); gl.setScissor(0, 0, w, h); gl.clear(); res.value.set(w / 1.7, h / 1.7); gl.render(v.scene, v.cam); c.getContext('2d')!.drawImage(canvas, 0, 0); size(); return c
  }
  const size = () => {
    W = canvas.clientWidth; H = canvas.clientHeight // its own size, so a phone's sliding address bar neither stretches nor rebuilds it
    gl.setPixelRatio(sharp); gl.setSize(W, H, false); wake()
  }
  const draw = (now: number) => {
    raf = 0; drawn++
    const dt = document.querySelector('.boss[open]') ? 0 : Math.min((now - last) / 1000, 1 / 30) || 1 / 60, t = now / 1000
    // A device that can't keep up gets fewer pixels, not fewer frames.
    if (busy && sharp > 1) { late = now - last > 30 ? late + 1 : Math.max(0, late - 0.5); if (late > 24) { late = 0; sharp = Math.max(1, sharp * 0.8); size() } }
    last = now; busy = false
    // The canvas travels with the page and is moved back each frame, so scrolling never tears.
    canvas.style.transform = `translate(${scrollX}px, ${scrollY}px)`
    gl.setScissor(0, 0, W, H); gl.clear()
    let any = false, made = false
    for (const v of views) {
      if (!v.seen) continue
      const b = (v.box = v.el.getBoundingClientRect())
      if (b.bottom < 0 || b.top > H || !b.width) continue
      any = true
      if (!v.built) { if (made) { wake(); continue } build(v); made = true }
      const built = v.built!
      const lx = Math.max(-1, Math.min(1, (mouse.x - (b.x + b.width / 2)) / (W * 0.45))), ly = Math.max(-1, Math.min(1, (mouse.y - (b.y + b.height * 0.4)) / (H * 0.6)))
      v.look = { x: lx, y: ly }
      const turn = v.scene.children[0], calm = still || !!v.game
      if (!v.drag) { v.vx *= 0.965; v.vy *= 0.9; v.ry += v.vx; v.rx += v.vy; v.ry -= Math.sin(v.ry) * 0.035; v.rx *= 0.93 } // settles back to the front
      v.turned = Math.abs(v.vx) > 0.02 ? v.turned + Math.abs(v.vx) : 0
      if (v.turned > Math.PI * 4) { v.turned = 0; v.fx.burst(new T.Vector3(0, 0.8, 1), 30, [C_STAR, '#ffffff', '#f47a2a'], 1.4); note(11, 0.5) } // two full turns make it dizzy
      turn.rotation.y = v.ry + (calm ? 0 : lx * (built.yaw ?? 0.5) * 0.45); turn.rotation.x = v.rx + (calm ? 0 : ly * (built.pitch ?? 0.3) * 0.4)
      turn.scale.setScalar(v.lift.step(dt))
      if (built.root.visible) built.tick?.(still ? 0 : t, dt, still ? { x: 0, y: 0 } : v.look, (o) => (inside(v) && !v.game ? touch(v, o) : null))
      v.game?.tick(dt); v.fx.step(dt)
      const y = H - b.bottom
      gl.setViewport(b.x, y, b.width, b.height); gl.setScissor(b.x, y, b.width, b.height)
      res.value.set(b.width, b.height)
      if (built.shoot) built.shoot(v.cam, b.width, b.height)
      else if (v.cam.aspect !== b.width / b.height) { v.cam.aspect = b.width / b.height; v.cam.updateProjectionMatrix() }
      gl.render(v.scene, v.cam)
      if (v.film) { const r = gl.getPixelRatio(); v.film(canvas, b.x * r, b.y * r, b.width * r, b.height * r) }
      if (!v.el.classList.contains('live')) v.el.classList.add('live')
    }
    // Sleep when nobody is playing: saves battery and keeps the fans quiet.
    if (any && (now < awake || views.some((v) => v.drag || v.game || v.fx.alive || v.lift.moving || v.built?.springs?.some((s) => s.moving)))) { busy = true; kick() }
    else if (any && !still) setTimeout(kick, 90) // idle: about ten frames a second
  }
  const kick = () => { if (!document.hidden) raf ||= requestAnimationFrame(draw) }
  const wake = () => { awake = performance.now() + 1600; kick() }

  const inside = (v: View) => mouse.x > v.box.left && mouse.x < v.box.right && mouse.y > v.box.top && mouse.y < v.box.bottom
  const aim = (v: View) => { const b = v.box; at.set(((mouse.x - b.x) / b.width) * 2 - 1, -((mouse.y - b.y) / b.height) * 2 + 1); ray.setFromCamera(at, v.cam) }
  // Where the pointer meets a flat surface through o, in o's own coordinates.
  const touch = (v: View, o: T.Object3D, normal = UP) => {
    aim(v); o.updateWorldMatrix(true, false)
    plane.setFromNormalAndCoplanarPoint(normal.clone().applyQuaternion(o.getWorldQuaternion(q)), o.getWorldPosition(new T.Vector3()))
    const p = ray.ray.intersectPlane(plane, new T.Vector3())
    return p && o.worldToLocal(p)
  }
  const pick = (v: View) => {
    v.box = v.el.getBoundingClientRect(); aim(v)
    const hit = ray.intersectObject(v.scene.children[0], true)[0]
    return { i: v.built?.toys?.findIndex(({ on }) => { for (let o: T.Object3D | null = hit?.object ?? null; o; o = o.parent) if (o === on) return true; return false }) ?? -1, p: hit?.point }
  }
  for (const v of views) {
    v.el.addEventListener('pointerenter', () => { v.lift.to = 1.05; wake() })
    v.el.addEventListener('pointerleave', () => { v.lift.to = 1; v.built?.toys?.[v.over]?.hover?.(false); v.over = -1; wake() })
    let sx = 0, sy = 0, moved = 0
    v.el.addEventListener('pointerdown', (e) => {
      mouse.x = e.clientX; mouse.y = e.clientY; wake()
      if (v.game) { v.box = v.el.getBoundingClientRect(); return v.game.tap?.() }
      v.drag = true; sx = e.clientX; sy = e.clientY; moved = 0
    })
    v.el.addEventListener('pointermove', (e) => {
      mouse.x = e.clientX; mouse.y = e.clientY
      if (v.game) return
      if (!v.drag) { const { i: o, p } = pick(v); if (o !== v.over) { v.built?.toys?.[v.over]?.hover?.(false); v.built?.toys?.[o]?.hover?.(true); v.over = o; v.el.style.cursor = o < 0 ? 'grab' : 'pointer'; if (p && o >= 0) v.fx.burst(p, 3, undefined, 0.6, 0.6) } return }
      const dx = e.clientX - sx, dy = e.clientY - sy; sx = e.clientX; sy = e.clientY; moved += Math.abs(dx) + Math.abs(dy)
      if (moved > 6 && !v.el.hasPointerCapture(e.pointerId)) v.el.setPointerCapture(e.pointerId)
      v.vx = dx * 0.011; v.vy = dy * 0.006; v.ry += v.vx; v.rx = Math.max(-0.7, Math.min(0.9, v.rx + v.vy)); v.el.style.cursor = 'grabbing'
    })
    const end = (e: PointerEvent) => {
      if (!v.drag) return
      v.drag = false; v.el.style.cursor = ''
      if (moved < 6 && e.type === 'pointerup') {
        v.vx = 0; const { i, p } = pick(v), toy = v.built?.toys?.[i]
        if (toy && p) { // quick pokes in a row climb the scale and throw more confetti
          combo = performance.now() - poked < 900 ? combo + 1 : 0; poked = performance.now()
          toy.poke(v.fx, p); note(combo)
          if (toy.say) { const line = toy.say[(v.said = (v.said ?? -1) + 1) % toy.say.length]; v.hud?.say(line); clearTimeout(v.hush); v.hush = window.setTimeout(() => v.game || v.hud?.idle(), 3200) }
          v.fx.burst(p, Math.min(8 + combo * 3, 40), undefined, 1 + Math.min(combo, 10) * 0.05)
        }
      }
      wake()
    }
    v.el.addEventListener('pointerup', end); v.el.addEventListener('pointercancel', end)
  }
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.('input, textarea, select, dialog, [contenteditable]')) return
    const v = views.find((x) => x.game)
    if (e.key.toLowerCase() === 'b' && (v || location.pathname === '/play/')) return void import('../boss').then((m) => m.boss())
    if (v) {
      if (e.key === 'Escape') return v.el.querySelector<HTMLButtonElement>('.hud button')?.click()
      if (v.game!.key && (/^(Arrow| )/.test(e.key) || /^[wasd1-4]$/i.test(e.key))) { e.preventDefault(); v.game!.key(e.key.length === 1 ? e.key.toLowerCase() : e.key); wake() }
      return
    }
    // Space scrolls the page as usual, unless somebody is in the middle of typing on the laptop.
    const typing = e.timeStamp - typed < 2500
    if (/^[\w.,;:'"()[\]{}<>=+*/!?-]$/.test(e.key) || (typing && e.key === ' ')) for (const x of views) if (x.seen && x.built?.key) {
      typed = e.timeStamp; if (e.key === ' ') e.preventDefault()
      const line = x.built.key(e.key, x.fx); if (line) { x.hud?.say(line); setTimeout(() => x.hud?.idle(), 3500) } wake() }
  })
  const io = new IntersectionObserver((es) => { for (const e of es) views.find((v) => v.el === e.target)!.seen = e.isIntersecting; wake() }, { rootMargin: '80px' })
  els.forEach((e) => io.observe(e))
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; wake() }, { passive: true })
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', () => canvas.clientWidth === W && canvas.clientHeight === H ? wake() : size()); addEventListener('three:paint', wake); document.addEventListener('visibilitychange', wake)
  size()
}
const UP = new T.Vector3(0, 1, 0), C_STAR = '#ffe08a'
