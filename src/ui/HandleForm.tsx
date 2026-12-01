import { useId, useState } from 'react'

import { type Handle, parseHandle } from '../vendors/github'

const problems = {
  empty: 'Type your GitHub handle.',
  malformed:
    "A GitHub handle is up to 39 letters, digits and single hyphens, and doesn't start or end with a hyphen.",
}

export function HandleForm({
  busy,
  onHandle,
}: {
  busy: boolean
  onHandle: (handle: Handle) => void
}) {
  const [problem, setProblem] = useState<keyof typeof problems>()
  const id = useId()
  return (
    <form
      className="handle"
      aria-busy={busy || undefined}
      onSubmit={(e) => {
        e.preventDefault()
        if (busy) return
        const raw = String(new FormData(e.currentTarget).get('handle') ?? '')
        const handle = parseHandle(raw)
        if (!handle) return setProblem(raw.trim() ? 'malformed' : 'empty')
        setProblem(undefined)
        onHandle(handle)
      }}
    >
      <label htmlFor={`${id}-input`}>Or use your GitHub handle</label>
      <div className="handle-row">
        <input
          id={`${id}-input`}
          name="handle"
          placeholder="octocat"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={problem ? true : undefined}
          aria-describedby={problem ? `${id}-error` : undefined}
          onChange={() => setProblem(undefined)}
        />
        {/* aria-disabled, not disabled, so the button keeps focus while GitHub answers. */}
        <button
          type="submit"
          className="button primary handle-button"
          aria-disabled={busy || undefined}
        >
          {/* Both labels share one grid cell, so the button is always as wide as the longer one. */}
          <span aria-hidden={busy || undefined}>Look up</span>
          <span aria-hidden={!busy || undefined}>Looking up…</span>
        </button>
      </div>
      {problem && (
        <p id={`${id}-error`} role="alert" className="handle-error">
          {problems[problem]}
        </p>
      )}
      <p role="status" className="visually-hidden">
        {busy ? 'Looking up your GitHub activity…' : ''}
      </p>
    </form>
  )
}
