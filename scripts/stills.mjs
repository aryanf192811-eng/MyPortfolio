// Photographs every 3D scene, so pages have a picture before (or without) JavaScript.
// Run while `npm run dev` is up, after changing a scene: node scripts/stills.mjs [port] [scene…]
import { mkdirSync } from 'node:fs'
import puppeteer from 'puppeteer'
import sharp from 'sharp'
const [port = 4321, ...only] = process.argv.slice(2)
const where = { lounge: '/', desk: '/about/', server: '/backend-engineer-gujarat/', snake: '/python-backend-developer/', chip: '/cs-fundamentals/', cap: '/parul-university-software-engineer/', laptop: '/sde-candidate-gujarat/', trophy: '/hackathons/', robot: '/ai-seo-consultant/', mail: '/contact/', rocket: '/work/', pencil: '/notes/', briefcase: '/resume/', bars: '/work/soundrich-hearing/' }
mkdirSync('src/assets/still', { recursive: true })
const browser = await puppeteer.launch()
const page = await browser.newPage()
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1.6 })
for (const [name, path] of Object.entries(where)) {
  if (only.length && !only.includes(name)) continue
  await page.goto(`http://localhost:${port}${path}`, { waitUntil: 'load' })
  await page.addStyleTag({ content: 'html,body,.band,.tint{background:none!important}.s3d>img,astro-dev-toolbar{display:none!important}' })
  const el = await page.$(`.s3d[data-scene="${name}"]`)
  await el.scrollIntoView(); await page.mouse.move(5, 5)
  await page.waitForSelector(`.s3d[data-scene="${name}"].live`)
  await new Promise((r) => setTimeout(r, 1500)) // springs settle
  await sharp(await el.screenshot({ omitBackground: true })).resize({ width: 960, withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 90 }).toFile(`src/assets/still/${name}.webp`)
  console.log(name)
}
await browser.close()
