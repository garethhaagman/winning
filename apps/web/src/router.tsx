import { createBrowserRouter } from 'react-router-dom'

import { ErrorPage } from './routes/error-page'
import { HomePage } from './routes/home-page'
import { homePageLoader } from './routes/home-page-loader'
import { OnboardingPage } from './routes/onboarding-page'
import { onboardingPageLoader } from './routes/onboarding-page-loader'
import { RootLayout } from './routes/root-layout'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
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
    ],
  },
])
