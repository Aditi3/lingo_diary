// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'

import { App } from './App'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test('shows the message of the server', async () => {
  const fetchMock = vi.fn(() =>
    Promise.resolve(Response.json({ message: 'Hello, test!', commit: 'abc' })),
  )
  vi.stubGlobal('fetch', fetchMock)

  render(<App />)

  expect(screen.getByRole('status').textContent).toBe('Loading…')
  await screen.findByText('Hello, test!')
  expect(screen.queryByRole('status')).toBeNull()
  expect(fetchMock).toHaveBeenCalledWith('/api/hello', expect.anything())
})

test('shows an error if the server fails', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.stubGlobal('fetch', () => Promise.resolve(new Response('Oops', { status: 500 })))

  render(<App />)

  expect((await screen.findByRole('alert')).textContent).toContain('Could not reach the server')
  expect(screen.queryByRole('status')).toBeNull()
})
