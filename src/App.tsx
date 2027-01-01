import { useEffect, useState } from 'react'

import type { HelloResponse } from '../shared/api'

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; message: string }

async function fetchHello(signal: AbortSignal): Promise<HelloResponse> {
  const response = await fetch('/api/hello', { signal })
  if (!response.ok) throw new Error(`GET /api/hello answered with status ${response.status}`)
  return (await response.json()) as HelloResponse
}

export function App() {
  const [state, setState] = useState<State>({ status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()
    fetchHello(controller.signal)
      .then(({ message }) => setState({ status: 'ready', message }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error(error)
        setState({ status: 'error' })
      })
    return () => controller.abort()
  }, [])

  return (
    <main>
      <h1>Lingo Diary</h1>
      {state.status === 'loading' && <p role="status">Loading…</p>}
      {state.status === 'error' && (
        <p role="alert">Could not reach the server. Check your connection and reload the page.</p>
      )}
      {state.status === 'ready' && <p>{state.message}</p>}
      <footer>Build {__APP_COMMIT__.slice(0, 7)}</footer>
    </main>
  )
}
