import { isRouteErrorResponse, useRouteError } from 'react-router-dom'

import { ErrorState } from '../components/ui/route-error-state'

export function ErrorPage() {
  const error = useRouteError()

  if (isRouteErrorResponse(error)) {
    return <ErrorState code={error.status} message={error.statusText} />
  }

  const message =
    error instanceof Error ? error.message : 'An unexpected error occurred'

  return <ErrorState code={500} message={message} />
}
