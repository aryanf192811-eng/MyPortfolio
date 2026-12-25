// Builds one PDF per role from src/data/resume.mjs into public/. Run: npm run resume:pdf
import { writeFileSync } from 'node:fs'
import puppeteer from 'puppeteer'
import { PDFDocument } from 'pdf-lib'
import { roles, work, project, awards, certs } from '../src/data/resume.mjs'

const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
const li = (items, keys) => `<ul>${keys.map((k) => { if (!items[k]) throw new Error(`No bullet "${k}"`); return `<li>${esc(items[k])}</li>` }).join('')}</ul>`
// Black on white with blue links, one column, a standard font and the headings applicant-tracking software looks for.
// No tables, icons, columns or images: the text comes out of the PDF in reading order.
const html = (r, pt) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>Ganpati Kumar, ${esc(r.headline)}</title><style>
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font:${pt}pt/1.42 Arial,Helvetica,sans-serif;color:#000;background:#fff;padding:12mm 15mm 8mm;width:210mm}
header{text-align:center}h1{font-size:21pt;line-height:1.1}.role{font-size:11pt;font-weight:700;margin:.6mm 0}a{color:#0b4fd6;text-decoration:underline;text-underline-offset:1.5pt}
h2{font-size:1.08em;border-bottom:.8pt solid #000;margin:3.6mm 0 1.8mm;padding-bottom:.6mm}
.h{display:flex;justify-content:space-between;gap:4mm}.h b{font-size:1.03em}.h span{white-space:nowrap}ul{padding-left:4.5mm;margin:.6mm 0 2.2mm}li{margin:.5mm 0}
</style><body><header><h1>Ganpati Kumar</h1><p class="role">${esc(r.headline)}</p>
<p>Vadodara, Gujarat, India | <a href="mailto:aryanf192811@gmail.com">aryanf192811@gmail.com</a> | <a href="https://ganpatikumar.me">ganpatikumar.me</a></p>
<p><a href="https://www.linkedin.com/in/ganpati-kumar-sde">linkedin.com/in/ganpati-kumar-sde</a> | <a href="https://github.com/aryanf192811-eng">github.com/aryanf192811-eng</a></p></header>
<h2>Professional Summary</h2><p>${esc(r.summary)}</p>
<h2>Technical Skills</h2>${r.skills.map(([k, v]) => `<p><b>${esc(k)}:</b> ${esc(v)}</p>`).join('')}
<h2>Work Experience</h2>${r.jobs.map(([k, i]) => `<div class="h"><b>${esc(work[k].title)}, ${esc(work[k].org)}</b><span><a href="https://${work[k].url}">${work[k].url}</a> | ${work[k].date}</span></div>${li(work[k].items, i)}`).join('')}
<h2>Projects</h2>${r.projects.map(([k, i]) => { const p = project[k]; return `<div class="h"><b>${esc(p.name)}: ${esc(p.sub)}</b><span>${p.page ? `<a href="https://ganpatikumar.me/work/${p.page}/">Case study</a> | ` : ''}<a href="https://${p.url}">GitHub</a></span></div><p>Technologies: ${esc(p.stack)}</p>${li(p.items, i)}` }).join('')}
<h2>Education</h2><div class="h"><b>B.Tech, Computer Science and Engineering, Parul University, Vadodara</b><span>2025 – 2029</span></div><p>CGPA: 7.80 / 10</p>
<h2>Certifications</h2><p>${certs.map(([a, b]) => `${esc(a)}, ${b}`).join(' | ')}</p>
<h2>Achievements</h2><ul>${awards.map(([a, b]) => `<li>${esc(a)}: ${esc(b)}</li>`).join('')}</ul></body></html>`

const browser = await puppeteer.launch()
let failed = false
await Promise.all(roles.map(async (r) => {
  const page = await browser.newPage()
  // The largest type that still fits one A4 page. Below about 9.4pt is too small to read, so trim the content instead.
  let doc, pt = 11
  do {
    pt -= 0.2
    await page.setContent(html(r, pt))
    doc = await PDFDocument.load(await page.pdf({ preferCSSPageSize: true, tagged: true }))
  } while (doc.getPageCount() > 1 && pt > 9.4)
  doc.setTitle(`Ganpati Kumar, ${r.headline}`); doc.setAuthor('Ganpati Kumar'); doc.setSubject(r.summary); doc.setKeywords(r.skills.flatMap(([, v]) => v.split(/[,;] /))); doc.setCreator('ganpatikumar.me')
  writeFileSync(`public/${r.file}`, await doc.save())
  const n = doc.getPageCount()
  const links = doc.getPage(0).node.Annots()?.size() ?? 0
  console.log(`${r.file}: ${n} page${n > 1 ? 's' : ''}, ${pt.toFixed(1)}pt, ${links} clickable links`)
  if (n > 1) failed = true
}))
await browser.close()
if (failed) { console.error('A résumé ran past one page. Trim src/data/resume.mjs.'); process.exit(1) }
