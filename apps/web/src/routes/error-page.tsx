import { isRouteErrorResponse, useRouteError } from 'react-router-dom'

export function ErrorPage() {
  const error = useRouteError()

  const message = isRouteErrorResponse(error)
    ? error.statusText
    : error instanceof Error
      ? error.message
      : 'Unexpected routing error'

  return (
    <div className="rounded-3xl border border-rose-400/30 bg-rose-400/10 p-6 text-rose-50">
      <p className="text-sm uppercase tracking-[0.2em] text-rose-300">
        Route Error
      </p>
      <p className="mt-3 text-lg">{message}</p>
    </div>
  )
}
