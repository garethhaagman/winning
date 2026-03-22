import { isRouteErrorResponse, useRouteError } from 'react-router-dom'

import { RouteErrorState } from '../components/ui/route-error-state'

export function ErrorPage() {
  const error = useRouteError()

  const message = isRouteErrorResponse(error)
    ? error.statusText
    : error instanceof Error
      ? error.message
      : 'Unexpected routing error'

  return <RouteErrorState message={message} />
}
