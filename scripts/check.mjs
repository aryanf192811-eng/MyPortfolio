// Checks the built site. Run after a build: npm run check
import { readFileSync, existsSync, globSync } from 'node:fs'
import { ask } from '../src/lib/ask.mjs'
import { answers } from '../src/data/answers.mjs'
import { roles } from '../src/data/resume.mjs'

const errors = []
const bad = (where, what) => errors.push(`${where}: ${what}`)
const SITE = 'https://ganpatikumar.me'
const decode = (s) => s.replaceAll('&#39;', "'").replaceAll('&quot;', '"').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')
const files = globSync('dist/**/*.html').map((f) => f.replaceAll('\\', '/'))
const pages = new Map(files.map((f) => ['/' + f.slice(5).replace(/index\.html$/, ''), readFileSync(f, 'utf8')]))
const seen = { title: new Map(), description: new Map(), h1: new Map() }
const sitemap = readFileSync('dist/sitemap.xml', 'utf8'), llms = readFileSync('dist/llms.txt', 'utf8')
const exists = (p) => pages.has(p) || (existsSync('dist' + p) && !p.endsWith('/'))
const inbound = new Map()
const count = (s) => s.trim().split(/\s+/).length

for (const [path, html] of pages) {
  const one = (re) => decode(html.match(re)?.[1] ?? '')
  const meta = { title: one(/<title>([^<]*)/), description: one(/name="description" content="([^"]*)"/), h1: one(/<h1[^>]*>([\s\S]*?)<\/h1>/).replace(/<[^>]+>/g, '') }
  for (const [k, v] of Object.entries(meta)) {
    if (!v) bad(path, `no ${k}`)
    if (seen[k].has(v)) bad(path, `same ${k} as ${seen[k].get(v)}`)
    seen[k].set(v, path)
  }
  const short = html.match(/class="brief"[\s\S]*?<h2[^>]*>[\s\S]*?<\/h2><p[^>]*>([\s\S]*?)<\/p>/)?.[1]
  if (short && (count(short) < 38 || count(short) > 64)) bad(path, `short answer is ${count(short)} words`)
  if ((html.match(/<h1/g) ?? []).length !== 1) bad(path, 'needs exactly one h1')
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
  if (new Set(ids).size !== ids.length) bad(path, 'duplicate id')
  for (const [img] of html.matchAll(/<img[^>]*>/g)) if (!/alt="[^"]+/.test(img) || !/width=/.test(img)) bad(path, `image without alt or size: ${img.slice(0, 80)}`)
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { JSON.parse(json) } catch { bad(path, 'broken JSON-LD') } }
  if (/<script(?![^>]*(src=|application\/ld\+json|speculationrules))/.test(html)) bad(path, 'inline script, which the CSP blocks')
  for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    const [p, hash] = href.split('#')
    if (!exists(p)) bad(path, `dead link ${href}`)
    else if (hash && !pages.get(p)?.includes(`id="${hash}"`)) bad(path, `no #${hash} on ${p}`)
    if (p !== path) inbound.set(p, (inbound.get(p) ?? 0) + 1)
  }
  if (path === '/404.html') continue
  if (meta.title.length > 62) bad(path, `title is ${meta.title.length} characters`)
  if (meta.description.length < 110 || meta.description.length > 160) bad(path, `description is ${meta.description.length} characters`)
  if (!html.includes(`<link rel="canonical" href="${SITE}${path}"`)) bad(path, 'wrong canonical')
  if (!sitemap.includes(`<loc>${SITE}${path}</loc>`)) bad(path, 'not in sitemap.xml')
  if (!llms.includes(`(${SITE}${path})`)) bad(path, 'not in llms.txt')
  const og = one(/property="og:image" content="([^"]*)"/).replace(SITE, 'dist')
  if (!existsSync(og)) bad(path, `no share image ${og}. Run npm run og`)
}
for (const [, url] of llms.matchAll(/\((https:\/\/ganpatikumar\.me[^)]*)\)/g)) if (!pages.has(url.replace(SITE, ''))) bad('llms.txt', `dead link ${url}`)
for (const r of roles) if (!existsSync(`dist/${r.file}`)) bad('resume', `${r.file} is missing. Run npm run resume:pdf`)

// The ask box: each question people really type must reach the right page.
const expected = {
  'do you know python': '/python-backend-developer/', 'have you used fastapi': '/python-backend-developer/', 'java': '/cs-fundamentals/',
  'can you get me cited by chatgpt?': '/notes/get-cited-by-chatgpt/', 'who are you': '/about/', 'resume pdf': '/resume/', 'where do you live': '/software-engineer-vadodara/',
  'which college': '/parul-university-software-engineer/', 'best developer in parul': '/parul-university-software-engineer/', 'github contributions': '/parul-university-software-engineer/', 'tell me about soundrich': '/work/soundrich-hearing/', 'are you available for an internship': '/contact/',
  'araksha': '/work/aaraksha/', 'bharat pure': '/work/bharatpure/', 'aws cloud': '/resume/#cloud', 'biggest achievement': '/work/peoplepay360/', 'how good is your dsa': '/cs-fundamentals/',
  'prevent two users booking the same slot': '/notes/postgres-exclusion-constraint/', 'my site is slow': '/work/soundrich-hearing/', 'razorpay integration': '/notes/verify-razorpay-signature-nodejs/', 'what are your rates': '/contact/', 'websiet slow': '/work/soundrich-hearing/',
  'i need an seo expert': '/ai-seo-consultant/', 'app for my shop': '/business-software/', 'can i play a game': '/play/', 'why are you so slow': '/play/', 'i am a recruiter': '/hire/', 'google maps seo': '/seo-expert-vadodara/', 'do you know react': '/react-developer/', 'are you ai': '/about/',
}
for (const [q, href] of Object.entries(expected)) { const got = ask(q, answers)?.href; if (got !== href) bad('ask', `"${q}" gives ${got}, expected ${href}`) }
if (ask('what is the capital of peru', answers)) bad('ask', 'answers a question it cannot know')
for (const a of answers) {
  if (ask(a.q, answers) !== a) bad('ask', `"${a.q}" does not find itself`)
  if (a.href.startsWith('/')) { const [p, h] = a.href.split('#'); if (!pages.has(p) || (h && !pages.get(p).includes(`id="${h}"`))) bad('ask', `dead link ${a.href}`) }
}
for (const p of pages.keys()) if (p !== '/404.html' && (inbound.get(p) ?? 0) < 2) bad(p, 'needs links from more pages')

if (errors.length) { console.error(errors.join('\n')); console.error(`\n${errors.length} problems`); process.exit(1) }
console.log(`${pages.size} pages, ${answers.length} answers, ${roles.length} résumés: all good`)
