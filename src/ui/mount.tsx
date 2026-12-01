import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fredoka/wght.css'
import '../index.css'
import { Layout } from './Layout'

export function mount(page: ReactNode) {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Layout>{page}</Layout>
    </StrictMode>,
  )
}
