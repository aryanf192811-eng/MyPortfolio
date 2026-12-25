// One WebGL canvas draws every 3D scene on the page, each inside its own element.
import { T, Spring, res, type Built, type Look } from './kit'
import { scenes } from './scenes'

type View = { el: HTMLElement; built?: Built; scene: T.Scene; cam: T.PerspectiveCamera; rx: number; ry: number; vx: number; vy: number; drag: boolean; seen: boolean; look: Look; over: number; box: DOMRect; lift: Spring }
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

export function start(els: HTMLElement[]) {
  const canvas = document.createElement('canvas')
  canvas.className = 'gl'; canvas.setAttribute('aria-hidden', 'true')
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' })
  gl.outputColorSpace = T.LinearSRGBColorSpace; gl.setScissorTest(true); gl.setClearColor(0, 0)
  document.body.append(canvas)
  let W = 0, H = 0, raf = 0, last = 0, awake = 0
  const mouse = { x: innerWidth / 2, y: innerHeight / 2 }, ray = new T.Raycaster(), at = new T.Vector2()

  const views: View[] = els.map((el) => {
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, 0.1, 60)
    scene.add(new T.Group())
    return { el, scene, cam, rx: 0, ry: 0, vx: 0, vy: 0, drag: false, seen: false, look: { x: 0, y: 0 }, over: -1, box: el.getBoundingClientRect(), lift: new Spring(1, 1, 180, 12) }
  })

  // A scene is built the first time it comes near the screen, one per frame, so a phone never stalls.
  const build = (v: View) => {
    const built = (v.built = scenes[v.el.dataset.scene!](v.el)), [ex, ey, ez] = built.eye ?? [0, 0.4, 7]
    v.cam.fov = built.fov ?? 28; v.cam.position.set(ex, ey, ez); v.cam.lookAt(...(built.aim ?? [0, 0, 0])); v.cam.updateProjectionMatrix()
    v.scene.children[0].add(built.root)
  }
  const size = () => {
    W = document.documentElement.clientWidth; H = innerHeight
    const dpr = Math.min(devicePixelRatio, 2)
    gl.setPixelRatio(dpr); gl.setSize(W, H, false); wake()
  }
  const draw = (now: number) => {
    raf = 0
    const dt = Math.min((now - last) / 1000, 1 / 30) || 1 / 60, t = now / 1000
    last = now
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
      const turn = v.scene.children[0]
      if (!v.drag) { v.vx *= 0.94; v.vy *= 0.9; v.ry += v.vx; v.rx += v.vy; v.ry -= Math.sin(v.ry) * 0.035; v.rx *= 0.93 } // settles back to the front
      turn.rotation.y = v.ry + (still ? 0 : lx * (built.yaw ?? 0.5) * 0.45); turn.rotation.x = v.rx + (still ? 0 : ly * (built.pitch ?? 0.3) * 0.4)
      turn.scale.setScalar(v.lift.step(dt))
      built.tick?.(still ? 0 : t, dt, still ? { x: 0, y: 0 } : v.look)
      const y = H - b.bottom
      gl.setViewport(b.x, y, b.width, b.height); gl.setScissor(b.x, y, b.width, b.height)
      res.value.set(b.width, b.height)
      if (v.cam.aspect !== b.width / b.height) { v.cam.aspect = b.width / b.height; v.cam.updateProjectionMatrix() }
      gl.render(v.scene, v.cam)
      if (!v.el.classList.contains('live')) v.el.classList.add('live')
    }
    // Sleep when nobody is playing: saves battery and keeps the fans quiet.
    if (any && (now < awake || views.some((v) => v.drag || v.lift.moving || v.built?.springs?.some((s) => s.moving)))) kick()
    else if (any && !still) setTimeout(kick, 90) // idle: about ten frames a second
  }
  const kick = () => { if (!document.hidden) raf ||= requestAnimationFrame(draw) }
  const wake = () => { awake = performance.now() + 1600; kick() }

  const pick = (v: View, e: PointerEvent) => {
    const b = v.box = v.el.getBoundingClientRect()
    at.set(((e.clientX - b.x) / b.width) * 2 - 1, -((e.clientY - b.y) / b.height) * 2 + 1)
    ray.setFromCamera(at, v.cam)
    const hit = ray.intersectObject(v.scene, true)[0]?.object
    return v.built?.toys?.findIndex(({ on }) => { for (let o: T.Object3D | null = hit ?? null; o; o = o.parent) if (o === on) return true; return false }) ?? -1
  }
  for (const v of views) {
    v.el.addEventListener('pointerenter', () => { v.lift.to = 1.05; wake() })
    v.el.addEventListener('pointerleave', () => { v.lift.to = 1; v.built?.toys?.[v.over]?.hover?.(false); v.over = -1; wake() })
    let sx = 0, sy = 0, moved = 0
    v.el.addEventListener('pointerdown', (e) => { v.drag = true; sx = e.clientX; sy = e.clientY; moved = 0; wake() })
    v.el.addEventListener('pointermove', (e) => {
      if (!v.drag) { const o = pick(v, e); if (o !== v.over) { v.built?.toys?.[v.over]?.hover?.(false); v.built?.toys?.[o]?.hover?.(true); v.over = o; v.el.style.cursor = o < 0 ? 'grab' : 'pointer' } return }
      const dx = e.clientX - sx, dy = e.clientY - sy; sx = e.clientX; sy = e.clientY; moved += Math.abs(dx) + Math.abs(dy)
      if (moved > 6 && !v.el.hasPointerCapture(e.pointerId)) v.el.setPointerCapture(e.pointerId)
      v.vx = dx * 0.011; v.vy = dy * 0.006; v.ry += v.vx; v.rx = Math.max(-0.7, Math.min(0.9, v.rx + v.vy)); v.el.style.cursor = 'grabbing'
    })
    const end = (e: PointerEvent) => { if (!v.drag) return; v.drag = false; v.el.style.cursor = ''; if (moved < 6 && e.type === 'pointerup') { v.vx = 0; const i = pick(v, e); v.built?.toys?.[i]?.poke() } wake() }
    v.el.addEventListener('pointerup', end); v.el.addEventListener('pointercancel', end)
    v.el.querySelector('button')?.addEventListener('click', () => { v.built?.toys?.forEach((x) => x.poke()); wake() })
  }
  const io = new IntersectionObserver((es) => { for (const e of es) views.find((v) => v.el === e.target)!.seen = e.isIntersecting; wake() }, { rootMargin: '80px' })
  els.forEach((e) => io.observe(e))
  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; wake() }, { passive: true })
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', size); addEventListener('three:paint', wake); document.addEventListener('visibilitychange', wake)
  size()
}
