import { isRouteErrorResponse, useRouteError } from 'react-router-dom'

export function ErrorPage() {
  const error = useRouteError()

  const message = isRouteErrorResponse(error)
    ? error.statusText
    : error instanceof Error
      ? error.message
      : 'Unexpected routing error'

  return (
    <div className="rounded-panel border border-danger/30 bg-danger/10 p-space-card text-dangerForeground">
      <p className="text-sm uppercase tracking-[0.2em] text-danger">
        Route Error
      </p>
      <p className="mt-space-sm text-lg">{message}</p>
    </div>
  )
}
