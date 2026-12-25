const STOP = new Set('a an the is are you your do does did can could i me my in on for of to and or what how which with have has know it be at'.split(' '))
export const words = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9+]+/g, ' ').trim().split(' ').filter((w) => w && !STOP.has(w))

// Scores each answer by shared words, rare words counting more. ponytail: exact words plus prefixes, no synonyms beyond `k`; add embeddings only if real questions miss.
export function ask(question, answers) {
  const docs = answers.map((x) => ({ x, q: new Set(words(x.q)), k: new Set(words(x.k)) }))
  const has = (set, w) => set.has(w) || (w.length > 3 && [...set].some((t) => t.length > 3 && (t.startsWith(w) || w.startsWith(t))))
  const terms = [...new Set(words(question))]
  let best = null, top = 0
  for (const d of docs) {
    let score = 0
    for (const w of terms) {
      const df = docs.filter((o) => has(o.q, w) || has(o.k, w)).length
      if (df) score += ((has(d.q, w) ? 1.5 : 0) + (has(d.k, w) ? 1 : 0)) * Math.log(1 + docs.length / df)
    }
    if (score > top) { top = score; best = d.x }
  }
  return best
}
