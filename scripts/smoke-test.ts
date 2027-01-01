// Checks that a deployment works: node scripts/smoke-test.ts <url> <commit>
// It tries again for a while, because a new deployment or address may need some time.
const ATTEMPTS = 18
const WAIT_MS = 10_000

const [url, commit] = process.argv.slice(2)
if (!url || !commit) throw new Error('Usage: node scripts/smoke-test.ts <url> <commit>')

async function get(path: string): Promise<string> {
  const response = await fetch(new URL(path, url), { signal: AbortSignal.timeout(10_000) })
  if (!response.ok) throw new Error(`${path} answered with status ${response.status}`)
  return response.text()
}

async function check(): Promise<void> {
  const page = await get('/')
  if (!page.includes('<div id="root">')) throw new Error('/ is not the page of the app')

  const hello = JSON.parse(await get('/api/hello')) as { commit?: string }
  if (hello.commit !== commit) {
    throw new Error(`/api/hello runs commit ${hello.commit}, expected ${commit}`)
  }
}

for (let attempt = 1; ; attempt++) {
  try {
    await check()
    console.log(`${url} works and runs commit ${commit}`)
    break
  } catch (error) {
    console.log(`Attempt ${attempt} of ${ATTEMPTS}: ${String(error)}`)
    if (attempt === ATTEMPTS) process.exit(1)
    await new Promise((resolve) => setTimeout(resolve, WAIT_MS))
  }
}
