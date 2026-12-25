// Pointer to CSS variables. The 3D itself is all in global.css.
const fine = matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches

const follow = (el: HTMLElement, x: string, y: string) => {
  el.addEventListener('pointermove', (e) => {
    const b = el.getBoundingClientRect()
    el.style.setProperty(x, (((e.clientX - b.x) / b.width) * 2 - 1).toFixed(3))
    el.style.setProperty(y, (((e.clientY - b.y) / b.height) * 2 - 1).toFixed(3))
  }, { passive: true })
  el.addEventListener('pointerleave', () => { el.style.removeProperty(x); el.style.removeProperty(y) })
}
if (fine) {
  document.querySelectorAll<HTMLElement>('.stage').forEach((el) => follow(el, '--mx', '--my'))
  document.querySelectorAll<HTMLElement>('.tilt').forEach((el) => follow(el, '--tx', '--ty'))
}
// Layer buttons: bring one plate to the front, or show them all apart.
for (const bar of document.querySelectorAll<HTMLElement>('.layers')) {
  bar.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button')
    if (!b) return
    const stage = bar.closest<HTMLElement>('.stage')!
    if (b.dataset.l) stage.dataset.front = b.dataset.l
    else delete stage.dataset.front
    bar.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)))
  })
}
export {}
