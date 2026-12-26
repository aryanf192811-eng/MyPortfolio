// Draws a 1200 x 630 share image for every built page. Run after a build: npm run og, then build again.
import { readFileSync, mkdirSync, globSync } from 'node:fs'
import puppeteer from 'puppeteer'
const font = (f) => `data:font/woff2;base64,${readFileSync(`src/fonts/${f}.woff2`).toString('base64')}`
// The hero's still picture, or its screenshot, goes on the card.
const still = (html) => { const src = html.match(/class="s3d[^>]*>\s*<img[^>]*src="(\/[^"]+)"/)?.[1]; return src && `data:image/webp;base64,${readFileSync('dist' + src).toString('base64')}` }
mkdirSync('public/og', { recursive: true })
const browser = await puppeteer.launch()
const page = await browser.newPage()
await page.setViewport({ width: 1200, height: 630 })
for (const file of globSync('dist/**/*.html').map((f) => f.replaceAll('\\', '/')).filter((f) => !/404\.html|2026-wrapped/.test(f))) { // the Wrapped has a picture of its own
  const html = readFileSync(file, 'utf8')
  const name = file.slice(5).replace(/\/?index\.html$/, '').replaceAll('/', '-') || 'home'
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]
  const text = h1.replace(/<[^>]+>/g, '').trim(), hero = still(html)
  await page.setContent(`<style>
    @font-face{font-family:G;src:url(${font('gabarito')});font-weight:600 800}
    *{box-sizing:border-box;margin:0}body{width:1200px;height:630px;padding:60px 64px;background:#fffdfb;color:#082624;font-family:G;display:grid;grid-template:1fr auto/${hero ? '1.15fr 1fr' : '1fr'};gap:0 36px;border-bottom:18px solid #f47a2a}
    h1{font-size:${text.length < 30 ? 104 : text.length < 48 ? 78 : text.length < 75 ? 64 : 54}px;line-height:1.02;letter-spacing:-.025em;font-weight:800;text-wrap:balance;align-self:center}
    img{width:100%;height:470px;object-fit:contain;grid-row:1/span 2;grid-column:2;align-self:center;border-radius:14px}p{font-size:30px;font-weight:700}p b{color:#a83f06}</style>
    <h1>${text}</h1>${hero ? `<img src="${hero}">` : ''}<p><b>Ganpati Kumar</b> &nbsp;ganpatikumar.me</p>`)
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: `public/og/${name}.jpg`, type: 'jpeg', quality: 80 })
}
await browser.close()
