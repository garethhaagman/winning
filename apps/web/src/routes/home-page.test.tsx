import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { HomePageView } from './home-page'

describe('HomePage', () => {
  it('renders dependency statuses from data', () => {
    render(
      <HomePageView
        error={null}
        health={{
          service: 'api',
          timestamp: new Date().toISOString(),
          database: {
            ok: true,
            message: 'Connection is healthy',
          },
          redis: {
            ok: true,
            message: 'Connection is healthy',
          },
        }}
      />
    )

    expect(screen.getByText(/Connected to api/i)).toBeInTheDocument()
    expect(screen.getAllByText(/Connection is healthy/i)).toHaveLength(2)
  })
})
