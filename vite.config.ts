import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// No network access at all: user data cannot leave the page. Build-only because dev HMR needs a websocket.
// blob: workers are mediabunny's own encoder helpers; they inherit this CSP, so connect-src 'none' still binds them.
const csp = "default-src 'self'; connect-src 'none'; img-src 'self' data:; worker-src 'self' blob:; object-src 'none'; base-uri 'none'; form-action 'none'"

export default defineConfig({
  base: './',
  build: { rolldownOptions: { input: ['index.html', 'faq.html', 'privacy.html'] } },
  plugins: [
    react(),
    {
      name: 'csp',
      apply: 'build',
      transformIndexHtml: () => [
        { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
      ],
    },
  ],
})
