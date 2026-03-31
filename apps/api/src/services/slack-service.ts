import { AppError } from '../lib/http'
import {
  getConnectedIntegrationByProvider,
  updateIntegrationMetadataByProvider,
} from './integration-service'

type SlackIntegrationMetadata = {
  botToken?: string | null
  selectedChannelId?: string | null
  teamId?: string | null
  teamName?: string | null
  enterpriseId?: string | null
  enterpriseName?: string | null
}

type SlackChannelsResponse = {
  ok?: boolean
  error?: string
  channels?: Array<{
    id?: string
    name?: string
    is_archived?: boolean
    is_member?: boolean
  }>
  response_metadata?: {
    next_cursor?: string
  }
}

function getSlackMetadata(metadata: unknown): SlackIntegrationMetadata {
  if (!metadata || typeof metadata !== 'object') {
    return {}
  }

  return metadata as SlackIntegrationMetadata
}

async function requireSlackIntegration(workosId: string) {
  const integration = await getConnectedIntegrationByProvider({
    workosId,
    provider: 'SLACK',
  })

  if (!integration) {
    throw new AppError('slack_not_connected', 'Slack is not connected', 404)
  }

  const metadata = getSlackMetadata(integration.metadata)

  if (!metadata.botToken) {
    throw new AppError('slack_not_configured', 'Slack bot token is missing', 503)
  }

  return {
    integration,
    metadata,
    botToken: metadata.botToken,
  }
}

export async function listSlackChannels(workosId: string) {
  const { metadata, botToken } = await requireSlackIntegration(workosId)
  const channels: Array<{ id: string; name: string }> = []
  let cursor = ''

  do {
    const params = new URLSearchParams({
      exclude_archived: 'true',
      limit: '200',
      types: 'public_channel,private_channel',
    })

    if (cursor) {
      params.set('cursor', cursor)
    }

    const response = await fetch(
      `https://slack.com/api/conversations.list?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${botToken}`,
        },
      }
    )

    const payload = (await response.json()) as SlackChannelsResponse

    if (!response.ok || !payload.ok) {
      throw new AppError(
        'slack_api_error',
        payload.error ?? 'Failed to load Slack channels',
        502
      )
    }

    channels.push(
      ...(payload.channels ?? [])
        .filter(
          (channel) =>
            channel.id &&
            channel.name &&
            channel.is_archived !== true &&
            channel.is_member !== false
        )
        .map((channel) => ({
          id: channel.id!,
          name: channel.name!,
        }))
    )

    cursor = payload.response_metadata?.next_cursor ?? ''
  } while (cursor)

  return {
    channels: channels.sort((left, right) => left.name.localeCompare(right.name)),
    selectedChannelId: metadata.selectedChannelId ?? null,
  }
}

export async function setSelectedSlackChannel(input: {
  workosId: string
  channelId: string
}) {
  const { metadata } = await requireSlackIntegration(input.workosId)
  const { channels } = await listSlackChannels(input.workosId)

  if (!channels.some((channel) => channel.id === input.channelId)) {
    throw new AppError(
      'slack_channel_not_found',
      'Selected Slack channel is not available',
      400
    )
  }

  await updateIntegrationMetadataByProvider({
    workosId: input.workosId,
    provider: 'SLACK',
    metadata: {
      ...metadata,
      selectedChannelId: input.channelId,
    },
  })
}

export async function sendSlackPullRequestSummary(input: {
  workosId: string
  category: string
  title: string
  summary: string
  customerImpact: string
  repositoryFullName: string
  pullRequestUrl: string
}) {
  const { metadata, botToken } = await requireSlackIntegration(input.workosId)

  if (!metadata.selectedChannelId) {
    return {
      sent: false,
      reason: 'channel_not_selected',
    }
  }

  const response = await fetch('https://slack.com/api/chat.postMessage', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${botToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      channel: metadata.selectedChannelId,
      text: `${input.category}: ${input.title}`,
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: `${input.category}: ${input.title}`,
          },
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Repository*\n${input.repositoryFullName}`,
            },
          ],
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: input.summary,
          },
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Why it matters*\n${input.customerImpact}`,
          },
        },
        {
          type: 'actions',
          elements: [
            {
              type: 'button',
              text: {
                type: 'plain_text',
                text: 'View pull request',
              },
              url: input.pullRequestUrl,
            },
          ],
        },
      ],
    }),
  })

  const payload = (await response.json()) as { ok?: boolean; error?: string }

  if (!response.ok || !payload.ok) {
    throw new AppError(
      'slack_api_error',
      payload.error ?? 'Failed to send Slack message',
      502
    )
  }

  return {
    sent: true,
  }
}
