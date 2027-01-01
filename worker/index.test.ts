import { expect, test } from 'vitest'

import app from './index'

test('says hello and names its commit', async () => {
  const response = await app.request('/api/hello')

  expect(response.status).toBe(200)
  expect(await response.json()).toEqual({
    message: 'Hello from the server!',
    commit: 'test-commit',
  })
})

test('answers unknown API paths with a JSON 404', async () => {
  const response = await app.request('/api/nope')

  expect(response.status).toBe(404)
  expect(await response.json()).toEqual({ error: 'Not found' })
})
