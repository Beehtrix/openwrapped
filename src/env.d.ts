interface ImportMetaEnv {
  /** Umami Cloud website ID; unset or invalid means no analytics and the no-network CSP. Set in .env.production. */
  readonly VITE_UMAMI_WEBSITE_ID?: string
}
