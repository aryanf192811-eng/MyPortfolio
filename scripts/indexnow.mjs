// Tells Bing, and the assistants that read Bing, about every page. Run after a deploy that changed something: npm run indexnow
import { globSync } from 'node:fs'
const SITE = 'https://ganpatikumar.me', key = globSync('public/*.txt').map((f) => f.match(/([0-9a-f]{32})\.txt$/)?.[1]).find(Boolean)
const urlList = [...(await (await fetch(`${SITE}/sitemap.xml`)).text()).matchAll(/<loc>([^<]+)/g)].map((m) => m[1])
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation: `${SITE}/${key}.txt`, urlList }) })
console.log(`${urlList.length} pages sent: ${r.status} ${r.statusText}`); if (!r.ok) process.exit(1)
