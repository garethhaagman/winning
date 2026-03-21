import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { HomePageView } from './home-page'

describe('HomePage', () => {
  it('renders the signed out auth prompt', () => {
    const { getByText } = render(
      <HomePageView
        session={{
          authenticated: false,
          user: null,
        }}
      />
    )

    expect(getByText(/Sign in with WorkOS/i)).toBeInTheDocument()
    expect(getByText(/No active session/i)).toBeInTheDocument()
  })
})
