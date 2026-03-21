import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { HomePageView } from './home-page'

describe('HomePage', () => {
  it('renders the signed out auth prompt', () => {
    const { getByRole, getByText } = render(
      <HomePageView
        session={{
          authenticated: false,
          user: null,
          onboardingCompleted: false,
          role: null,
        }}
      />
    )

    expect(getByRole('heading', { name: /Sign in/i })).toBeInTheDocument()
    expect(getByText(/Sign in or create an account/i)).toBeInTheDocument()
  })
})
