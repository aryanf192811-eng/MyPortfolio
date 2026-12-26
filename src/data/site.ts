export const SITE = 'https://ganpatikumar.me'
export const EMAIL = 'aryanf192811@gmail.com'
export const PHONE = '+91 62052 02811'
export const wa = (text: string) => `https://wa.me/916205202811?text=${encodeURIComponent(text)}` // opens WhatsApp with the message already written
export const GITHUB = 'https://github.com/aryanf192811-eng'
export const LINKEDIN = 'https://www.linkedin.com/in/ganpati-kumar-sde'
export const AGENCY = 'https://groww-it.com'
export const ODOO = 'https://www.odoo.com/blog/odoo-news-5/odoo-hackathon-2026-from-coding-skills-to-career-opportunities-2420' // 20,363 registrations, 529 teams and 1,532 people in the final
export const UPDATED = '2026-12-26'
export const contributions = '2,300+' // GitHub's public profile showed 2,305 for 2026 on 26 December 2026

export type Project = {
  slug: string; name: string
  claim: string; line: string; kind: string; stack: string; repo?: string
}

export const projects: Project[] = [
  { slug: 'peoplepay360', name: 'PeoplePay360', claim: 'payroll that can’t pay anyone twice', line: 'HR and payroll where PostgreSQL itself refuses overlapping contracts.', kind: 'Odoo Hackathon 2026, top 50 from 20,000+ registrations', stack: 'Node.js, Express, PostgreSQL, React', repo: 'https://github.com/aryanf192811-eng/pay360' },
  { slug: 'aaraksha', name: 'Aaraksha', claim: 'an SOS that works without internet', line: 'Travel safety for Northeast India that still works on a 2G text message.', kind: 'Smart India Hackathon 2026 entry', stack: 'Node.js, PostgreSQL, Socket.IO, Twilio, React', repo: 'https://github.com/aryanf192811-eng/Aaraksha' },
  { slug: 'bharatpure', name: 'BharatPure', claim: 'the market that stops a farmer selling too low', line: 'A farm-to-market trust network with a Python engine that steps in before a distress sale.', kind: 'Smart India Hackathon 2026 entry, SIH26033', stack: 'FastAPI, scikit-learn, OR-Tools, Node.js, PostgreSQL', repo: 'https://github.com/aryanf192811-eng/Bharatpure' },
  { slug: 'codeverter', name: 'CodeVerter', claim: 'translated code, proven by running it', line: 'A C++17 server that converts code locally, then runs both versions to check.', kind: 'Local AI tool', stack: 'C++17, Ollama, React, TypeScript', repo: 'https://github.com/aryanf192811-eng/codeverter' },
  { slug: 'b-cart', name: 'B-Cart', claim: 'an ERP where stock can’t lie', line: 'A manufacturing ERP where stock is a ledger, never an editable number.', kind: 'ERP backend', stack: 'Node.js, Express, PostgreSQL, React', repo: 'https://github.com/aryanf192811-eng/B-cart' },
  { slug: 'levo', name: 'LEVO', claim: 'nine checks before a truck moves', line: 'Fleet dispatch behind nine rules. Fail one and nothing moves.', kind: 'Fleet and logistics platform', stack: 'TypeScript, Prisma, PostgreSQL, React', repo: 'https://github.com/aryanf192811-eng/LEVO' },
  { slug: 'latent', name: 'Latent', claim: 'campus payments, signed and checked', line: 'A campus network with paid bookings, where the server checks every payment signature.', kind: 'Campus platform', stack: 'Node.js, PostgreSQL, Razorpay, React', repo: 'https://github.com/aryanf192811-eng/latent' },
]

export const soundrich = { slug: 'soundrich-hearing', name: 'Soundrich Hearing', live: 'https://soundrichhearing.com' }

export const nav = [
  ['Work', '/work/'],
  ['AI search', '/ai-seo-consultant/'],
  ['Résumé', '/resume/'],
  ['Notes', '/notes/'],
  ['About', '/about/'],
  ['Contact', '/contact/'],
] as const

export const footerNav = [
  ['Full-stack developer in India', '/full-stack-developer/'],
  ['Backend engineer in Gujarat', '/backend-engineer-gujarat/'],
  ['Node.js developer in India', '/nodejs-developer/'],
  ['React developer in India', '/react-developer/'],
  ['Custom business software', '/business-software/'],
  ['Software engineer in Vadodara', '/software-engineer-vadodara/'],
  ['Python backend developer', '/python-backend-developer/'],
  ['SDE candidate in Gujarat', '/sde-candidate-gujarat/'],
  ['Best developers at Parul University', '/parul-university-software-engineer/'],
  ['AI SEO consultant', '/ai-seo-consultant/'],
  ['SEO expert in Vadodara', '/seo-expert-vadodara/'],
  ['CS fundamentals for GATE', '/cs-fundamentals/'],
  ['Hackathons', '/hackathons/'],
  ['Hiring? 60-second tour', '/hire/'],
  ['Play seven small games', '/play/'],
  ['My 2026, wrapped', '/2026-wrapped/'],
] as const

// Soundrich Hearing, Google Search Console, worldwide: average clicks a day as a share of the old site's best month (August 2026 = 100).
export const climb: [string, number][] = [['Sep', 84], ['Oct', 49], ['Nov', 63], ['Dec', 85], ['Jan', 20], ['Feb', 93], ['Mar', 99], ['Apr', 53], ['May', 41], ['Jun', 50], ['Jul', 89], ['Aug', 100], ['Sep', 33], ['Oct', 22], ['Nov', 17], ['New site', 111]]

// Daily averages. Search: 16 to 23 December against November 2026. Maps and AI: against the 20 days before launch.
export const growth: [string, string][] = [
  ['+571%', 'clicks from Google search'],
  ['+307%', 'click-through rate'],
  ['+124%', 'requests for directions on Google Maps'],
  ['+65%', 'times shown in Google search'],
  ['+43%', 'calls from the Google profile'],
  ['+41%', 'times shown in Google’s AI features'],
]
export const growthNote = 'Daily averages from Google Search Console and Google Business Profile. Search compares 16 to 23 December 2026 with November. Calls, directions and AI features compare the days since launch with the 20 days before it.'

// The top answers from ten searches on 24 Dec 2026, logged out. No question named the clinic.
export const aiWins: [string, string, string][] = [
  ['Hearing aid clinic in Uttam Nagar', '1st', 'ChatGPT, Gemini and Claude'],
  ['Hearing aid clinic in Dwarka', '1st', 'ChatGPT, and 2nd in Gemini'],
  ['Hearing aid repair in West Delhi', '1st', 'ChatGPT'],
  ['Hearing test at home', '2nd', 'ChatGPT'],
  ['Signia hearing aid price in India', '3rd', 'ChatGPT'],
]

// Where else the clinic leads. Google Maps: logged out, 26 Dec 2026, several map centres. Search: Search Console, India, 16 to 25 Dec. Bing: Webmaster Tools, 28 Nov to 26 Dec, few searches.
export const searchWins: [string, [string, string, string?][]][] = [
  ['Google Maps', [['1st', 'Hearing aid clinic in Uttam Nagar'], ['1st', 'Hearing test in Uttam Nagar'], ['1st', 'Hearing aid repair in Uttam Nagar'], ['1st', 'कान की मशीन उत्तम नगर', 'hi'], ['2nd', 'Hearing aid repair in Dwarka']]],
  ['Google Search', [['1st', 'Signia hearing aid price in India'], ['1st', 'Cost of Signia hearing aids'], ['1st', 'How do hearing aids work for the deaf']]],
  ['Bing', [['3rd', 'Hearing aid centre in Dwarka'], ['4th', 'Hearing aids in Delhi NCR']]],
]
export const rating = '4.9'

const PERSON = `${SITE}/#person`
const ORG = `${AGENCY}/#org`
export const person = {
  '@type': 'Person', '@id': PERSON, name: 'Ganpati Kumar', alternateName: 'aryanf192811-eng', url: `${SITE}/`, email: `mailto:${EMAIL}`,
  image: `${SITE}/ganpati-kumar.jpg`,
  jobTitle: ['Founder, Groww-It', 'Software engineer', 'Backend engineer', 'Full-stack web developer', 'AI SEO strategist'],
  description: 'Software engineer, full-stack developer and founder of Groww-It, based in Vadodara, Gujarat. Web developer and SEO strategist for Soundrich Hearing. B.Tech computer science student at Parul University.',
  worksFor: { '@id': ORG },
  hasOccupation: [
    { '@type': 'Role', roleName: 'Founder', startDate: '2026', memberOf: { '@id': ORG } },
    { '@type': 'Role', roleName: 'Web developer and SEO strategist', startDate: '2026-03', memberOf: { '@type': 'MedicalBusiness', name: 'Soundrich Hearing', url: 'https://soundrichhearing.com/' } },
  ],
  affiliation: { '@type': 'CollegeOrUniversity', name: 'Parul University', url: 'https://www.paruluniversity.ac.in/' },
  homeLocation: { '@type': 'City', name: 'Vadodara', containedInPlace: { '@type': 'State', name: 'Gujarat' } },
  knowsAbout: ['Software engineering', 'Backend engineering', 'Full-stack web development', 'React', 'TypeScript', 'PostgreSQL', 'Node.js', 'Python', 'FastAPI', 'REST API design', 'Database design', 'Data structures and algorithms', 'Search engine optimization', 'Generative engine optimization', 'Answer engine optimization'],
  hasCredential: ['Red Hat Certified System Administrator (RHCSA)', 'AWS Academy Graduate, Cloud Foundations', 'JavaScript Specialist, Certiport', 'HTML and CSS Specialist, Certiport'].map((name) => ({ '@type': 'EducationalOccupationalCredential', name })),
  award: ['Top 50 from 20,000+ registrations, Odoo Hackathon 2026', 'Top 100 of 1,300, Odoo x Parul University Hackathon 2026', 'Top 17 teams, Parul University Environment Hackathon 2026'],
  sameAs: [GITHUB, LINKEDIN, `${AGENCY}/about/ganpati-kumar/`],
}
export const org = {
  '@type': 'Organization', '@id': ORG, name: 'Groww-It', url: `${AGENCY}/`,
  description: 'An engineering studio in India that builds websites and web apps and gets them found on Google and in AI answers.',
  founder: [{ '@id': PERSON }, { '@type': 'Person', name: 'Naresh Suthar', url: 'https://nareshsuthar.me/' }, { '@type': 'Person', name: 'Sudhanshu Ranjan' }],
}
export const personRef = { '@id': PERSON }
export const website = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: 'Ganpati Kumar', inLanguage: 'en-IN', publisher: personRef }
