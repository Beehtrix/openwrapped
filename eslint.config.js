import reactHooks from 'eslint-plugin-react-hooks'
import { defineConfig } from 'eslint/config'
import tseslint from 'typescript-eslint'

// Dependency direction (CONSTRAINTS.md): ui → video → domain/ingest/vendors, never back.
const noImports = (...patterns) => ({ 'no-restricted-imports': ['error', { patterns }] })
const ui = { regex: '(^|/)ui(/|$)', message: 'Only src/ui may depend on the UI.' }
// Shared UI helpers the video code may use. Keep this list short.
const uiExceptShared = { ...ui, regex: '(^|/)ui(/(?!errorMessage$)|$)' }
const video = { regex: '(^|/)video(/|$)', message: 'Domain, ingest and vendors must not depend on the video engine.' }
const react = { regex: '^react(-dom)?(/|$)', message: 'Domain, ingest and vendors stay framework-free.' }

export default defineConfig([
  { ignores: ['dist'] },
  tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  { files: ['src/domain.ts', 'src/format.ts', 'src/ingest/**', 'src/vendors/**'], rules: noImports(react, ui, video) },
  { files: ['src/video/**'], rules: noImports(uiExceptShared) },
])
