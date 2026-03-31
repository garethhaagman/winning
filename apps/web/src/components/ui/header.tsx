import { Gear, SignOut, UserCircle } from '@phosphor-icons/react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import type { AuthUser } from '@winning/types'
import { logout } from '../../lib/api-client'

type HeaderProps = {
  user?: AuthUser | null
}

export function Header({ user }: HeaderProps) {
  const navigate = useNavigate()
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function handleSignOut() {
    try {
      setIsSigningOut(true)
      const logoutUrl = await logout()

      window.location.href = logoutUrl
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-page/80 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-space-page-x">
        <button
          type="button"
          className="flex h-full cursor-pointer items-center select-none"
          onCopy={(event) => {
            event.preventDefault()
          }}
          onClick={() => {
            navigate('/')
          }}
        >
          <img
            src="/legendary.png"
            alt="Legendary"
            draggable={false}
            className="h-12 w-auto select-none object-contain"
          />
        </button>

        {user && (
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <button
                type="button"
                className="flex items-center gap-space-xs rounded-control p-space-2xs text-secondary transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
                aria-label="User menu"
              >
                <UserCircle size={22} weight="regular" />
              </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
              <DropdownMenu.Content
                align="end"
                sideOffset={8}
                className="z-50 min-w-48 overflow-hidden rounded-panel border border-border bg-surface p-space-2xs shadow-overlay"
              >
                <div className="px-space-sm py-space-xs">
                  <p className="text-sm font-medium text-foreground">
                    {user.firstName ?? user.email}
                  </p>
                  <p className="text-xs text-muted">{user.email}</p>
                </div>

                <DropdownMenu.Separator className="my-space-2xs h-px bg-border" />

                <DropdownMenu.Item
                  className="flex cursor-pointer items-center gap-space-xs rounded-control px-space-sm py-space-xs text-sm text-secondary outline-none transition hover:bg-surfaceAlt hover:text-foreground"
                  onSelect={() => {
                    window.location.href = '/settings'
                  }}
                >
                  <Gear size={16} />
                  Settings
                </DropdownMenu.Item>

                <DropdownMenu.Item
                  className="flex cursor-pointer items-center gap-space-xs rounded-control px-space-sm py-space-xs text-sm text-secondary outline-none transition hover:bg-surfaceAlt hover:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                  disabled={isSigningOut}
                  onSelect={handleSignOut}
                >
                  <SignOut size={16} />
                  {isSigningOut ? 'Signing out...' : 'Sign out'}
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        )}
      </div>
    </header>
  )
}
