import { createBrowserRouter } from 'react-router-dom'

import { ErrorPage } from './routes/error-page'
import { HomePage } from './routes/home-page'
import { homePageLoader } from './routes/home-page-loader'
import { RootLayout } from './routes/root-layout'
import { rootLayoutLoader } from './routes/root-layout-loader'
import { SettingsPage } from './routes/settings-page'
import { settingsPageLoader } from './routes/settings-page-loader'

function RouterHydrateFallback() {
  return (
    <div className="min-h-screen bg-page" aria-hidden="true" />
  )
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    hydrateFallbackElement: <RouterHydrateFallback />,
    loader: rootLayoutLoader,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        loader: homePageLoader,
        element: <HomePage />,
      },
      {
        path: 'settings',
        loader: settingsPageLoader,
        element: <SettingsPage />,
      },
    ],
  },
])
