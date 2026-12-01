import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { cspFor } from './src/csp'

// The CSP is build-only because dev HMR needs a websocket. VITE_UMAMI_WEBSITE_ID comes from .env.production (public, committed),
// so dev and tests run without analytics; an empty VITE_UMAMI_WEBSITE_ID in the environment builds without it.
export default defineConfig(({ mode }) => {
  const csp = cspFor(loadEnv(mode, '.', 'VITE_').VITE_UMAMI_WEBSITE_ID)
  return {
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
  }
})
