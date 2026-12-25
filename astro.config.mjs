import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://ganpatikumar.me',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' },
  // Keep scripts as files so the CSP in vercel.json can refuse inline JavaScript.
  vite: { build: { assetsInlineLimit: 0 } },
})
