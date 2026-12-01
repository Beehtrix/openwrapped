import { useId, useState } from 'react'

import { type Handle, parseHandle } from '../vendors/github'

export function HandleForm({
  busy,
  onHandle,
}: {
  busy: boolean
  onHandle: (handle: Handle) => void
}) {
  const [invalid, setInvalid] = useState(false)
  const id = useId()
  return (
    <form
      className="handle"
      onSubmit={(e) => {
        e.preventDefault()
        if (busy) return
        const handle = parseHandle(String(new FormData(e.currentTarget).get('handle') ?? ''))
        setInvalid(!handle)
        if (handle) onHandle(handle)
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
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-error` : undefined}
        />
        {/* aria-disabled, not disabled, so the button keeps focus while GitHub answers. */}
        <button type="submit" className="button primary" aria-disabled={busy || undefined}>
          {busy ? 'Looking up…' : 'Look up'}
        </button>
      </div>
      {invalid && (
        <p id={`${id}-error`} role="alert" className="handle-error">
          A GitHub handle is up to 39 letters, digits and single hyphens, and doesn't start or end
          with a hyphen.
        </p>
      )}
    </form>
  )
}
