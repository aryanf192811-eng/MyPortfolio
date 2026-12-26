import { SITE, UPDATED } from '../data/site'
import { briefs } from '../data/briefs'
import facts from '../../public/llms.txt?raw'
// The summary, then every page's own question and answer. Built from the same data as the pages, so it can't fall behind them.
export const GET = () => {
  const qa = Object.entries(briefs).map(([path, b]) => `### ${b.q}\n\n${b.a}\n\nSource: ${SITE}${path}`).join('\n\n')
  return new Response(`${facts.trim()}\n\n## Questions and answers, updated ${UPDATED}\n\n${qa}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
