const STOP = new Set('a an the is are you your do does did can could i me my in on for of to and or what how which with have has know it its be at so if s re ve ll please will would good'.split(' '))
export const words = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9+]+/g, ' ').trim().split(' ').filter((w) => w && !STOP.has(w))

const near = (a, b) => { // one slip apart: a letter wrong, missing, extra or swapped
  if (a === b) return true
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (a[i] === b[i] && i < a.length) i++
  const x = a.slice(i), y = b.slice(i)
  return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
}
// 1 for the same word, 0.8 for the same start (intern, internship), 0 otherwise
const has = (set, w) => (set.has(w) ? 1 : w.length > 3 && [...set].some((t) => t.length > 3 && Math.abs(t.length - w.length) < 5 && (t.startsWith(w) || w.startsWith(t))) ? 0.8 : 0)

// Scores each answer by shared words, rare words counting more, best first. ponytail: exact words, prefixes and one-letter slips in long words, no synonyms beyond `k`; add embeddings only if real questions miss.
export function score(question, answers, share = 0.3) {
  const docs = answers.map((x) => ({ x, q: new Set(words(x.q)), k: new Set(words(x.k)), score: 0, hits: 0 }))
  const vocab = new Set(docs.flatMap((d) => [...d.q, ...d.k]))
  const terms = [...new Set(words(question))].map((w) => (w.length < 6 || has(vocab, w) ? w : [...vocab].find((v) => v.length > 4 && near(w, v)) ?? w))
  const weights = terms.map((w) => ({ w, weight: 0 }))
  for (const [i, w] of terms.entries()) {
    const df = docs.filter((o) => has(o.q, w) || has(o.k, w)).length
    if (df) weights[i].weight = Math.log(1 + docs.length / df)
    if (df) for (const d of docs) {
      const s = has(d.q, w) * 1.5 + has(d.k, w)
      if (s) { d.score += s * weights[i].weight; d.hits++ }
    }
  }
  // One lucky word in a long question is not an answer.
  return { weights, best: docs.filter((d) => d.hits >= terms.length * share && d.hits).sort((a, b) => b.score - a.score || a.q.size - b.q.size) }
}
export const rank = (question, answers, share) => score(question, answers, share).best.map((d) => d.x)
export const ask = (question, answers) => rank(question, answers)[0] ?? null
