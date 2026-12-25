// One set of facts, five résumés. Used by /resume/ and by scripts/build-resume.mjs.
export const work = {
  growwit: { url: 'groww-it.com', title: 'Founder', org: 'Groww-It, engineering studio', date: '2026 – Present', items: {
    eng: 'Co-lead a studio that builds websites and web apps; own architecture, delivery and client contact',
    growth: 'Run client audits, technical SEO and AI search work, from first call to measured result',
  } },
  soundrich: { url: 'soundrichhearing.com', title: 'Web Developer & SEO Strategist', org: 'Soundrich Hearing (remote)', date: 'Mar 2026 – Present', items: {
    build: 'Rebuilt a WordPress site as a static site, now 297 pages, with a home page that loads in about 200 KB, checked by 480 browser tests',
    move: 'Moved the live site to Cloudflare Pages with permanent redirects for about 530 old addresses',
    growth: 'Raised average daily Google clicks 571% over November and click-through rate 307% in the first 8 days after launch',
    ai: 'Took the clinic to 1st in ChatGPT for “best hearing aid clinic in Delhi NCR”, and 1st in ChatGPT, Gemini and Claude for Uttam Nagar',
    price: 'Built a 571-price finder across 6 brands, plus area, blog and Hindi pages with structured data',
  } },
}
export const project = {
  aaraksha: { name: 'Aaraksha', sub: 'travel safety, Smart India Hackathon 2026 entry', url: 'github.com/aryanf192811-eng/Aaraksha', page: 'aaraksha', stack: 'Node.js, Express, PostgreSQL, Socket.IO, React, Twilio', items: {
    api: '173 REST endpoints, 45 tables and 37 real-time events behind four portals',
    sms: 'SOS works with no internet: the phone sends a text message that the server turns into a live incident',
    ml: 'Wrote logistic regression from scratch: 17 features, about 90 lines, no library, trained on simulated incidents',
    ui: 'Four React and TypeScript portals in three languages, sharing one live data model',
  } },
  bharatpure: { name: 'BharatPure', sub: 'fair farm prices, Smart India Hackathon 2026 team entry', url: 'github.com/aryanf192811-eng/Bharatpure', page: 'bharatpure', stack: 'Python, FastAPI, scikit-learn, OR-Tools, Node.js, PostgreSQL', items: {
    py: 'FastAPI decision engine for demand forecasts, fair prices, vehicle routes and what-if simulation',
    ml: 'Trained low, middle and high demand models with scikit-learn on real market data for two crops',
    route: 'Solved capacity-limited vehicle routing with OR-Tools over real road distances',
    api: '83 endpoints, 36 tables, an append-only record of 22 batch event types, and a 189-check backend regression suite',
  } },
  peoplepay: { name: 'PeoplePay360', sub: 'HR and payroll, Odoo Hackathon 2026 top 50 of 857', url: 'github.com/aryanf192811-eng/pay360', page: 'peoplepay360', stack: 'Node.js, Express, PostgreSQL (raw SQL), React, TypeScript', items: {
    db: 'PostgreSQL exclusion constraint makes overlapping active contracts impossible at database level',
    sim: 'What-if simulator runs the real payroll engine in a transaction and always rolls back',
    ui: 'React and TanStack Query interface with a payslip diff that explains why a salary changed',
  } },
  codeverter: { name: 'CodeVerter', sub: 'local AI code converter for 26 languages', url: 'github.com/aryanf192811-eng/codeverter', page: 'codeverter', stack: 'C++17, Ollama, React, TypeScript, GitHub Actions', items: {
    sys: 'C++17 HTTP server that streams from a local AI model and runs both versions of the code to compare output',
    move: 'Replaced a cloud-function version with a self-contained local server, tested on GitHub Actions',
  } },
  examforge: { name: 'ExamForge API', sub: 'exam preparation backend', url: 'github.com/aryanf192811-eng/examforge-backend', stack: 'Python, FastAPI, Pydantic, Supabase, Firebase, Docker', items: {
    py: 'FastAPI service with 12 routers: quizzes, flashcards, leaderboard, AI doubt-solving and code runs',
    ops: 'Docker packaging, per-user rate limits, structured logs and Firebase sign-in checks',
  } },
}
const skills = {
  lang: ['Languages', 'JavaScript, TypeScript, Python, C++, C, SQL; Java (learning)'],
  back: ['Backend', 'Node.js, Express, FastAPI, Prisma, Socket.IO, REST APIs, JWT; Django (working with now)'],
  py: ['Python', 'FastAPI, Pydantic, scikit-learn, OR-Tools, httpx, slowapi; Django (working with now)'],
  data: ['Databases', 'PostgreSQL, SQL, transactions, constraints, migrations, SQLite, Supabase'],
  front: ['Frontend', 'React, TypeScript, Tailwind CSS, Astro, HTML, CSS'],
  cloud: ['Cloud and Linux', 'Linux (RHCSA), AWS, Cloudflare, Vercel, Docker, GitHub Actions'],
  seo: ['Search', 'Technical SEO, structured data, Search Console, Core Web Vitals, AI search (GEO, AEO), local SEO'],
  cs: ['Core CS', 'Data structures, algorithms, DBMS, operating systems, computer networks'],
}
const s = (...k) => k.map((x) => skills[x])

/** @type {{id:string,file:string,label:string,short:string,headline:string,summary:string,skills:string[][],jobs:[keyof typeof work,string[]][],projects:[keyof typeof project,string[]][],proof:[string,string][]}[]} */
export const roles = [
  { id: 'backend', file: 'Ganpati_Resume.pdf', label: 'Backend or SDE', short: 'APIs, PostgreSQL, transactions, system design', headline: 'Backend Engineer (SDE)',
    summary: 'Backend engineer who puts the rules in the database, where nobody can skip them. Built 560+ API endpoints across seven projects and runs a live client website. Founder of Groww-It and B.Tech CSE student.',
    skills: s('lang', 'back', 'data', 'front', 'cloud', 'cs'),
    jobs: [['soundrich', ['build', 'move', 'growth']], ['growwit', ['eng']]],
    projects: [['peoplepay', ['db', 'sim']], ['aaraksha', ['api', 'sms']], ['codeverter', ['sys', 'move']]],
    proof: [['A database that refuses overlapping contracts', '/work/peoplepay360/'], ['Stock kept as a ledger, not a number', '/work/b-cart/'], ['Seven tests for a backend engineer', '/backend-engineer-gujarat/']] },
  { id: 'fullstack', file: 'Ganpati_Resume_Full-Stack.pdf', label: 'Full-stack or frontend', short: 'React, TypeScript, Node.js, fast websites', headline: 'Full-Stack Developer',
    summary: 'Full-stack developer who ships the whole thing: schema, API, interface and launch. Built four connected React portals for one platform, and a 297-page client site with a 200 KB home page. Founder of Groww-It.',
    skills: s('front', 'lang', 'back', 'data', 'cloud', 'cs'),
    jobs: [['growwit', ['eng']], ['soundrich', ['build', 'price', 'move']]],
    projects: [['aaraksha', ['ui', 'api']], ['peoplepay', ['ui', 'db']], ['codeverter', ['sys']]],
    proof: [['Four portals, one live picture', '/work/aaraksha/'], ['A 297-page site that loads in a blink', '/work/soundrich-hearing/'], ['How I work with a business', '/software-engineer-vadodara/']] },
  { id: 'python', file: 'Ganpati_Resume_Python.pdf', label: 'Python or applied ML', short: 'FastAPI, Django, scikit-learn, optimisation', headline: 'Python Backend Developer',
    summary: 'Python backend developer who puts models behind real APIs. Built a FastAPI decision engine that forecasts crop demand, prices fairly and routes vehicles. Working with Django now. Founder of Groww-It and B.Tech CSE student.',
    skills: s('py', 'data', 'lang', 'back', 'cloud', 'cs'),
    jobs: [['growwit', ['eng']], ['soundrich', ['build']]],
    projects: [['bharatpure', ['py', 'ml', 'route']], ['examforge', ['py', 'ops']], ['aaraksha', ['ml', 'api']]],
    proof: [['A FastAPI engine that spots a distress sale', '/work/bharatpure/'], ['My Python work in one place', '/python-backend-developer/'], ['The theory underneath', '/cs-fundamentals/']] },
  { id: 'cloud', file: 'Ganpati_Resume_Cloud.pdf', label: 'Cloud or DevOps', short: 'Linux, AWS, Cloudflare, CI/CD, migrations', headline: 'Cloud & DevOps Engineer (Entry Level)',
    summary: 'Red Hat Certified System Administrator who has moved a live business site between hosts and kept its old links working. Comfortable with Linux, DNS, continuous integration and the backend that runs on top. Founder of Groww-It.',
    skills: s('cloud', 'lang', 'back', 'data', 'cs'),
    jobs: [['soundrich', ['move', 'build']], ['growwit', ['eng']]],
    projects: [['examforge', ['ops', 'py']], ['codeverter', ['move', 'sys']], ['aaraksha', ['api', 'sms']]],
    proof: [['Moving a live site and redirecting 530 old links', '/notes/wordpress-to-static-migration/'], ['Replacing a cloud function with C++', '/work/codeverter/'], ['Certificates and background', '/about/']] },
  { id: 'growth', file: 'Ganpati_Resume_Web-SEO.pdf', label: 'Startup, marketing or SEO', short: 'Websites, search, AI visibility, measured growth', headline: 'Web Developer & AI Search Strategist',
    summary: 'Engineer who does growth: builds the site, gets it found on Google and in AI answers, and measures both. Founder of Groww-It. Web developer and SEO strategist for Soundrich Hearing.',
    skills: s('seo', 'front', 'back', 'lang', 'cloud'),
    jobs: [['soundrich', ['growth', 'ai', 'build', 'price']], ['growwit', ['growth', 'eng']]],
    projects: [['aaraksha', ['ui', 'sms']], ['codeverter', ['sys']]],
    proof: [['+571% clicks from Google', '/work/soundrich-hearing/'], ['How I get a business into AI answers', '/ai-seo-consultant/'], ['What 30 AI answers taught me', '/notes/get-cited-by-chatgpt/']] },
]
export const awards = [
  ['Odoo Hackathon 2026, zonal finalist', 'Top 50 of 857 teams, from 20,000+ registrations'],
  ['Odoo x Parul University Hackathon 2026, finalist', 'Top 100 of 1,300'],
  ['Parul University Environment Hackathon 2026, round 3', 'Top 17 teams'],
]
export const certs = [
  ['Red Hat Certified System Administrator (RHCSA)', 'Aug 2026'], ['JavaScript Specialist, Certiport', 'Aug 2026'],
  ['AWS Academy Graduate, Cloud Foundations', 'Apr 2026'], ['HTML & CSS Specialist, Certiport', 'Mar 2026'],
]
