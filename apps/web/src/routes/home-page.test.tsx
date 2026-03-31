import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { HomePageView } from './home-page'

describe('HomePage', () => {
  it('renders the signed out auth prompt', () => {
    const { getByRole } = render(
      <HomePageView
        githubAnalyses={[]}
        githubNeedsReconnect={false}
        githubRepositories={[]}
        session={{
          authenticated: false,
          user: null,
          role: null,
          integrations: {
            github: false,
            slack: false,
            linear: false,
          },
        }}
      />
    )

    expect(getByRole('link', { name: /Sign in/i })).toBeInTheDocument()
  })
})
