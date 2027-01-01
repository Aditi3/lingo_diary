import { Hono } from 'hono'

import type { HelloResponse } from '../shared/api'

const app = new Hono()

app.get('/api/hello', (c) =>
  c.json<HelloResponse>({ message: 'Hello from the server!', commit: __APP_COMMIT__ }),
)

app.notFound((c) => c.json({ error: 'Not found' }, 404))

export default app
