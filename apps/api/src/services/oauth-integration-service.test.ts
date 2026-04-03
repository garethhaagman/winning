import { beforeEach, describe, expect, it, vi } from 'vitest'

describe('getSlackConnectUrl', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('requests the Slack bot scopes needed by the app', async () => {
    vi.doMock('../lib/env', () => ({
      env: {
        csrfSecret: 'test-csrf-secret-1234567890',
        slackClientId: 'slack-client-id',
        slackRedirectUri:
          'https://legendary-web.onrender.com/api/integrations/slack/callback',
      },
    }))

    const { getSlackConnectUrl } = await import('./oauth-integration-service')

    const url = new URL(
      getSlackConnectUrl({
        workosId: 'user_123',
        returnTo: '/settings',
      })
    )

    expect(url.origin + url.pathname).toBe(
      'https://slack.com/oauth/v2/authorize'
    )
    expect(url.searchParams.get('client_id')).toBe('slack-client-id')
    expect(url.searchParams.get('redirect_uri')).toBe(
      'https://legendary-web.onrender.com/api/integrations/slack/callback'
    )
    expect(url.searchParams.get('scope')).toBe(
      'chat:write,channels:read,groups:read'
    )
  })
})
