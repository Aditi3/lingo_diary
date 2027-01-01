import { useRegisterSW } from 'virtual:pwa-register/react'

/** Registers the service worker, and offers to reload once a new version is ready. */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  // The live region is always there, so that screen readers announce the message when it appears.
  return (
    <div role="status" className="update-prompt">
      {needRefresh && (
        <>
          A new version is available.
          <button type="button" onClick={() => void updateServiceWorker()}>
            Reload
          </button>
        </>
      )}
    </div>
  )
}
