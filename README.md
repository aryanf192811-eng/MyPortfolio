# ganpatikumar.me

The portfolio of **Ganpati Kumar**: backend engineer, founder of [Groww-It](https://groww-it.com), and web developer and SEO strategist for [Soundrich Hearing](https://soundrichhearing.com).

**Live:** [ganpatikumar.me](https://ganpatikumar.me)

The idea: *I build systems that say no.* Each project refuses one specific bad thing, such as an overlapping contract, an overweight truck or a forged payment. Its page tells the story and lets you try to break it in the browser.

## What's here

| | |
|---|---|
| Pages | 46 static pages and a 404, plus two small serverless functions |
| Framework | [Astro](https://astro.build), plain CSS, small TypeScript files. No UI library |
| 3D scenes | [three.js](https://threejs.org), drawn in code with no model files. Drag them, hover them, click the lamp. They load only when on screen |
| Arcade | `/play/`: seven games, badges, a slap you can send to a friend, a score card, a six-second video and a boss key |
| Story films | Seven, one per project page. Scroll or press play, and the 3D scene acts out the problem and the fix |
| 2026 Wrapped | `/2026-wrapped/`: my year in 19 chapters. The skyline and the mountains are both drawn from my real GitHub activity. The songs are Apple’s 30-second previews, listed in `src/data/songs.ts` |
| Recruiter tour | `/hire/`: six slides, one minute |
| Live demos | Seven, one per project, in `src/components/demos` |
| Ask box | Over 130 written answers: my work, free engineering and SEO advice, and jokes. Matched in the browser. Anything they miss can go to an AI model, clearly labelled |
| Résumés | Five one-page PDFs, one per role, from a single data file |
| For search and AI | `sitemap.xml`, `robots.txt`, `llms.txt`, structured data, a share image per page |

## Optional extras

Both functions in `api/` stay switched off until their keys exist in Vercel. The site works without them.

| Feature | What to add in Vercel |
|---|---|
| AI answers in the Ask box (`api/ask.js`) | `GROQ_API_KEY`, from a free Groq account |
| Weekly leaderboard (`api/scores.js`) | Storage, then Upstash for Redis, connected to this project. It sets its own variables |

## Run it

Needs Node.js 22.12 or newer.

```bash
npm install
npm run dev         # http://localhost:4321
npm run build       # writes dist/
npm run check       # builds, then checks links, titles, schema, sitemap, llms.txt and the ask box
npm run indexnow    # after a deploy: tells Bing about every page
```

Run `npm run check` before every push. Vercel deploys whatever reaches `main`.

## Change something

| To change | Edit |
|---|---|
| Projects, menus, client numbers, my details for Google | `src/data/site.ts` |
| Résumé content | `src/data/resume.mjs`, then `npm run resume:pdf` |
| What the ask box can say | `src/data/answers.mjs` |
| A page | the matching file in `src/pages` |
| Colours, type and layout | `src/global.css` |
| The 3D scenes | `src/lib/three/scenes`; the character is `src/lib/three/person.ts` |
| The story films | words in `src/data/films.ts`, scenes in `src/lib/three/scenes/films.ts` |
| The start-to-finish cards and questions on each project page | `src/data/walks.ts` |
| 2026 Wrapped | `src/pages/2026-wrapped.astro`, `src/lib/wrapped.ts`, `src/lib/three/wrapped.ts`; the daily numbers are in `src/data/year.ts`, the songs in `src/data/songs.ts` |
| The short answer near the top of a page | `src/data/briefs.ts` |
| Badges, daily villains, score card | `src/data/badges.ts`, `src/lib/dare.ts`, `src/lib/share.ts` |
| Where Soundrich ranks first | `searchWins` and `aiWins` in `src/data/site.ts`, with the date in the note |
| The games | `src/lib/three/games.ts` and `slap.ts`; confetti, sound and saved scores are in `src/lib/three/fx.ts` |
| The layers shown under each project | `src/data/layers.ts` |

**Adding a page:** create the file, link to it from another page, and add a line to `public/llms.txt`. The sitemap picks it up by itself. Then run `npm run build && npm run og && npm run check` to make its share image and test it.

**Changing a 3D scene:** with the site running, run `npm run stills` to retake the still pictures. Visitors without JavaScript or WebGL see those, and the share images use them. Then build, run `npm run og`, and build again.

**Updating facts:** change `UPDATED` in `src/data/site.ts` when content really changes. The sitemap and structured data use that date.

## Things worth knowing

- **Scripts can't be inline.** The security policy in `vercel.json` blocks them, and `npm run check` fails if one appears.
- **The résumé build stops** if any PDF runs past one page.
- **The contact form** posts to EmailJS. The IDs in `contact.astro` are public browser identifiers, not secrets.
- **Client numbers** come from Google Search Console and a dated test. The site shows them as percentages. Keep the dates beside them.
- **`docs/`** describes the old React site, up to commit `c45669c`. It is kept for history.

## Sounds

The slaps, yells and groans in `src/assets/slap.mp3` are CC0 recordings from OpenGameArt: [yells by HaelDB](https://opengameart.org/content/male-gruntyelling-sounds), [thwacks by AntumDeluge](https://opengameart.org/content/thwack-sounds) and [punches by qubodup](https://opengameart.org/content/punch).

## Contact

[aryanf192811@gmail.com](mailto:aryanf192811@gmail.com) · [LinkedIn](https://www.linkedin.com/in/ganpati-kumar-sde) · [GitHub](https://github.com/aryanf192811-eng)
