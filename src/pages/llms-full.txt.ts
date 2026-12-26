import { SITE, UPDATED } from '../data/site'
import { briefs } from '../data/briefs'
import { walks } from '../data/walks'
import facts from '../../public/llms.txt?raw'
// The summary, then every page's own question and answer, then each project step by step. Built from the same data as the pages, so it can't fall behind them.
export const GET = () => {
  const qa = Object.entries(briefs).map(([path, b]) => `### ${b.q}\n\n${b.a}\n\nSource: ${SITE}${path}`).join('\n\n')
  const work = Object.entries(walks).map(([slug, w]) => `### ${w.h}\n\n${w.steps.map((s, i) => `${i + 1}. ${s.h}. ${s.t}`).join('\n')}\n\n${w.asks.map(([q, a]) => `Q: ${q}\nA: ${a}`).join('\n\n')}\n\nSource: ${SITE}/work/${slug}/`).join('\n\n')
  return new Response(`${facts.trim()}\n\n## Questions and answers, updated ${UPDATED}\n\n${qa}\n\n## How each project works, step by step\n\n${work}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
