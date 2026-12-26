// The weekly board. Stays asleep until a Redis store is connected to the project.
// A game asks for a signed ticket when it starts. A score only counts with that ticket, once, and only if enough time has passed to earn it.
import { randomUUID } from 'node:crypto'
import { allow, json, ours, read, redis, same, sign, stored } from './_kit.js'

const pace = { slap: 8, lounge: 4, rocket: 3, server: 4, chip: 3, snake: 4, cap: 4 } // the most points a second anyone could honestly make
const rude = /^(ASS|FUK|FUC|FUQ|FCK|SEX|CUM|TIT|DIK|DIC|COK|COC|FAG|NIG|NGR|KKK|JEW|GAY|HOE|HOR|VAG|PIS|PEE|POO|SHT|WTF|KYS|SUC|SUK|XXX|BCH|LND|CHU|MCB|BKL|MKC|BSD)$/
const week = () => Math.floor((Date.now() / 864e5 + 3) / 7) // turns over on Monday
const key = (game) => `board:${week()}:${game}`

export async function GET(request) {
  if (!stored) return json({ off: true })
  try {
    const game = new URL(request.url).searchParams.get('start')
    if (game) { if (!Object.hasOwn(pace, game)) return json({}, 400); const t = `${game}.${Date.now()}.${randomUUID()}`; return json({ ticket: `${t}.${sign(t)}` }) }
    const games = Object.keys(pace), rows = await redis(...games.map((g) => ['ZRANGE', key(g), 0, 4, 'REV', 'WITHSCORES']))
    return json({ boards: Object.fromEntries(games.map((g, i) => [g, Array.from({ length: rows[i].length / 2 }, (_, k) => [rows[i][k * 2], Number(rows[i][k * 2 + 1])])])) })
  } catch { return json({ off: true }) }
}

export async function POST(request) {
  if (!stored) return json({ off: true })
  if (!ours(request)) return json({ error: 'Not from here.' }, 403)
  const { ticket, score, name } = await read(request), [game, at, id, mac, ...rest] = typeof ticket === 'string' ? ticket.split('.') : []
  if (rest.length || !mac || !Object.hasOwn(pace, game) || !same(mac, sign(`${game}.${at}.${id}`))) return json({ error: 'That ticket isn’t one of ours.' }, 400)
  const age = (Date.now() - Number(at)) / 1000
  if (!Number.isInteger(score) || score < 1 || score > 9999 || age > 3600 || score > age * pace[game]) return json({ error: 'Nobody is that fast. Play it again?' }, 400)
  if (typeof name !== 'string' || !/^[A-Z]{3}$/.test(name) || rude.test(name)) return json({ error: 'Three letters, please. Nice ones.' }, 400)
  try {
    if (!(await allow(request, 'score', 20, 3600))) return json({ error: 'That’s plenty for one hour.' }, 429)
    const [fresh] = await redis(['SET', `used:${id}`, 1, 'NX', 'EX', 3700])
    if (!fresh) return json({ error: 'That score is already on the board.' }, 409)
    // ponytail: two people with the same initials share a row; add accounts if anyone ever cares that much
    const [, , place] = await redis(['ZADD', key(game), 'GT', score, name], ['EXPIRE', key(game), 1814400], ['ZREVRANK', key(game), name])
    return json({ place: place + 1 })
  } catch { return json({ error: 'The board fell over. Your score was real, though.' }, 503) }
}
