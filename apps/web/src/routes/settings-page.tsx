import { CaretDown, Check } from '@phosphor-icons/react'
import { type ChangeEvent, useState } from 'react'
import { useLoaderData, useNavigate } from 'react-router-dom'

import type { SlackChannel, UserRole } from '@winning/types'
import { Button } from '../components/ui/button'
import { updateRole, updateSlackChannel } from '../lib/api-client'
import { settingsPageLoader } from './settings-page-loader'

const integrationItems = [
  { id: 'github', label: 'GitHub' },
  { id: 'linear', label: 'Linear' },
  { id: 'slack', label: 'Slack' },
] as const

export function SettingsPage() {
  const navigate = useNavigate()
  const { session, slack } = useLoaderData() as Exclude<
    Awaited<ReturnType<typeof settingsPageLoader>>,
    Response
  >

  const [savedRoleValue, setSavedRoleValue] = useState<UserRole | null>(
    session.role
  )
  const [role, setRole] = useState<UserRole | null>(session.role)
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [savedSlackChannelId, setSavedSlackChannelId] = useState<string | null>(
    slack.selectedChannelId
  )
  const [selectedSlackChannelId, setSelectedSlackChannelId] = useState<
    string | null
  >(slack.selectedChannelId)
  const [isSavingSlackChannel, setIsSavingSlackChannel] = useState(false)
  const [slackSaved, setSlackSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const hasChanged = role !== savedRoleValue

  function handleRoleChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value

    setRole(value === '' ? null : (value as UserRole))
    setSaved(false)
    setError(null)
  }

  function handleSlackChannelChange(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value

    setSelectedSlackChannelId(value === '' ? null : value)
    setSlackSaved(false)
    setError(null)
  }

  async function handleSave() {
    if (!hasChanged) return

    setIsSaving(true)
    setSaved(false)
    setError(null)

    try {
      await updateRole(role)
      setSavedRoleValue(role)
      setSaved(true)
      navigate('/', { replace: true })
    } catch (err) {
      setRole(savedRoleValue)
      setError(err instanceof Error ? err.message : 'Failed to update role')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleSaveSlackChannel() {
    if (!selectedSlackChannelId) return

    setIsSavingSlackChannel(true)
    setSlackSaved(false)
    setError(null)

    try {
      const updatedChannelId = await updateSlackChannel(selectedSlackChannelId)

      setSavedSlackChannelId(updatedChannelId)
      setSelectedSlackChannelId(updatedChannelId)
      setSlackSaved(true)
    } catch (err) {
      setSelectedSlackChannelId(savedSlackChannelId)
      setError(
        err instanceof Error ? err.message : 'Failed to update Slack channel'
      )
    } finally {
      setIsSavingSlackChannel(false)
    }
  }

  return (
    <section className="flex flex-1 flex-col py-space-page-y">
      <div>
        <h1 className="text-3xl font-medium text-foreground">Settings</h1>
        <p className="mt-space-xs text-sm text-secondary">
          Manage your account preferences.
        </p>
      </div>

      <div className="mt-space-xl grid gap-space-xl lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
        <div>
          <div className="max-w-md rounded-panel border border-border bg-surface p-space-lg shadow-surface">
            <h2 className="text-sm font-medium text-foreground">
              User details
            </h2>
            <p className="mt-space-2xs text-xs text-muted">
              Current account information for this session.
            </p>

            <div className="mt-space-md space-y-space-sm">
              <div className="rounded-control border border-border bg-page px-space-sm py-space-sm">
                <p className="text-xs text-muted">
                  Name
                </p>
                <p className="mt-space-2xs text-sm text-foreground">
                  {session.user?.firstName
                    ? `${session.user.firstName}${session.user.lastName ? ` ${session.user.lastName}` : ''}`
                    : session.user?.email ?? 'Not provided'}
                </p>
              </div>

              <div className="rounded-control border border-border bg-page px-space-sm py-space-sm">
                <p className="text-xs text-muted">
                  Email
                </p>
                <p className="mt-space-2xs text-sm text-foreground">
                  {session.user?.email ?? 'Not provided'}
                </p>
              </div>

              <div className="rounded-control border border-border bg-page px-space-sm py-space-sm">
                <p className="text-xs text-muted">
                  Role
                </p>
                <p className="mt-space-2xs text-sm text-foreground">
                  {savedRoleValue
                    ? savedRoleValue.charAt(0).toUpperCase() +
                      savedRoleValue.slice(1)
                  : 'Not set'}
                </p>
              </div>
            </div>

            <div className="my-space-lg h-px bg-border" aria-hidden="true" />

            <div className="mt-space-lg">
              <label
                htmlFor="role-select"
                className="text-sm font-medium text-foreground"
              >
                Your Role
              </label>
              <p className="mt-space-2xs text-xs text-muted">
                Changing your role will update your dashboard and integrations.
              </p>
              <div className="relative mt-space-sm">
                <select
                  id="role-select"
                  value={role ?? ''}
                  onChange={handleRoleChange}
                  disabled={isSaving}
                  className="w-full appearance-none rounded-control border border-border bg-surface py-space-control-y pl-space-control-x pr-space-xl text-sm text-foreground transition focus:outline-none focus:ring-2 focus:ring-accent/40 disabled:opacity-50"
                >
                  <option value="">None (reset onboarding)</option>
                  <option value="sales">Sales</option>
                  <option value="engineering">Engineering</option>
                </select>
                <CaretDown
                  size={16}
                  className="pointer-events-none absolute right-space-sm top-1/2 -translate-y-1/2 text-muted"
                />
              </div>

              <div className="mt-space-md">
                <Button
                  disabled={!hasChanged || isSaving}
                  onClick={handleSave}
                  variant="primary"
                  size="sm"
                >
                  {isSaving ? 'Saving...' : 'Save changes'}
                </Button>
              </div>

              {saved && (
                <p className="mt-space-sm flex items-center gap-space-xs text-sm text-accent">
                  <Check size={16} weight="bold" />
                  Role updated
                </p>
              )}

              {error && (
                <p className="mt-space-sm text-sm text-danger">{error}</p>
              )}
            </div>
          </div>

          {session.integrations.slack && (
            <div className="mt-space-2xl max-w-md rounded-panel border border-border bg-surface p-space-lg shadow-surface">
              <h2 className="text-sm font-medium text-foreground">
                Slack delivery channel
              </h2>
              <p className="mt-space-2xs text-xs text-muted">
                Choose where merged pull request summaries should be posted.
              </p>

              <div className="relative mt-space-sm">
                <select
                  id="slack-channel-select"
                  value={selectedSlackChannelId ?? ''}
                  onChange={handleSlackChannelChange}
                  disabled={isSavingSlackChannel}
                  className="w-full appearance-none rounded-control border border-border bg-surface py-space-control-y pl-space-control-x pr-space-xl text-sm text-foreground transition focus:outline-none focus:ring-2 focus:ring-accent/40 disabled:opacity-50"
                >
                  <option value="">Select a Slack channel</option>
                  {slack.channels.map((channel: SlackChannel) => (
                    <option key={channel.id} value={channel.id}>
                      #{channel.name}
                    </option>
                  ))}
                </select>
                <CaretDown
                  size={16}
                  className="pointer-events-none absolute right-space-sm top-1/2 -translate-y-1/2 text-muted"
                />
              </div>

              <div className="mt-space-md">
                <Button
                  disabled={!selectedSlackChannelId || isSavingSlackChannel}
                  onClick={handleSaveSlackChannel}
                  variant="primary"
                  size="sm"
                >
                  {isSavingSlackChannel ? 'Saving...' : 'Save Slack channel'}
                </Button>
              </div>

              {slackSaved && (
                <p className="mt-space-sm flex items-center gap-space-xs text-sm text-accent">
                  <Check size={16} weight="bold" />
                  Slack channel updated
                </p>
              )}
            </div>
          )}
        </div>

        <aside className="rounded-panel border border-border bg-surface p-space-lg shadow-surface">
          <h2 className="text-sm font-medium text-foreground">
            Connected services
          </h2>
          <p className="mt-space-2xs text-xs text-muted">
            Current integration status for your account.
          </p>

          <div className="mt-space-md space-y-space-sm">
            {integrationItems.map((integration) => {
              const isConnected = session.integrations[integration.id]

              return (
                <div
                  key={integration.id}
                  className="flex items-center justify-between rounded-control border border-border bg-page px-space-sm py-space-sm"
                >
                  <div className="flex items-center gap-space-sm">
                    <span
                      className={`h-2.5 w-2.5 rounded-control ${
                        isConnected ? 'bg-success' : 'bg-danger'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-sm text-foreground">
                      {integration.label}
                    </span>
                  </div>

                  <span className="text-xs font-medium text-foreground">
                    {isConnected ? 'Connected' : 'Not connected'}
                  </span>
                </div>
              )
            })}
          </div>
        </aside>
      </div>
    </section>
  )
}
