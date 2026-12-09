export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return

  const workerGlobal = globalThis as typeof globalThis & {
    __sidecauseBountyCompletionWorker?: boolean
  }
  if (workerGlobal.__sidecauseBountyCompletionWorker) return
  workerGlobal.__sidecauseBountyCompletionWorker = true

  const { completeDueBounties } = await import('./lib/bounties/complete-due')
  const run = () => {
    void completeDueBounties().catch((error: unknown) => {
      console.error('Bounty completion polling failed.', error)
    })
  }

  run()
  const timer = setInterval(run, 30_000)
  timer.unref()
}
