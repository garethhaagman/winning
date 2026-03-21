import { createBrowserRouter } from 'react-router-dom'

import { ErrorPage } from './routes/error-page'
import { HomePage } from './routes/home-page'
import { homePageLoader } from './routes/home-page-loader'
import { OnboardingPage } from './routes/onboarding-page'
import { onboardingPageLoader } from './routes/onboarding-page-loader'
import { RootLayout } from './routes/root-layout'
import { rootLayoutLoader } from './routes/root-layout-loader'
import { SettingsPage } from './routes/settings-page'
import { settingsPageLoader } from './routes/settings-page-loader'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    loader: rootLayoutLoader,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        loader: homePageLoader,
        element: <HomePage />,
      },
      {
        path: 'onboarding',
        loader: onboardingPageLoader,
        element: <OnboardingPage />,
      },
      {
        path: 'settings',
        loader: settingsPageLoader,
        element: <SettingsPage />,
      },
    ],
  },
])
