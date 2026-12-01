import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fredoka/wght.css'
import { count } from '../analytics'
import '../index.css'
import { Layout, type Page } from './Layout'

export function mount(page: Page, content: ReactNode) {
  count(import.meta.env.VITE_UMAMI_WEBSITE_ID)
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Layout page={page}>{content}</Layout>
    </StrictMode>,
  )
}
