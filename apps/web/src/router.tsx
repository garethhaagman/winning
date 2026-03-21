import { createBrowserRouter } from 'react-router-dom'

import { ErrorPage } from './routes/error-page'
import { HomePage, homePageLoader } from './routes/home-page'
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
    ],
  },
])
