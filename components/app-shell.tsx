'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  Calculator,
  ChartNoAxesColumn,
  Clock,
  LayoutDashboard,
  LogOut,
  Menu,
  Plug,
  Settings,
  Sun,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { BrandMark } from '@/components/shared/ui-bits'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [{ href: '/app', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Your home',
    items: [
      { href: '/app/appliances', label: 'Appliances', icon: Plug },
      { href: '/app/analytics', label: 'Analytics', icon: ChartNoAxesColumn },
    ],
  },
  {
    label: 'Plan ahead',
    items: [
      { href: '/app/bill', label: 'Bill calculator', icon: Calculator },
      { href: '/app/solar', label: 'Solar', icon: Sun },
      { href: '/app/load-shedding', label: 'Load shedding', icon: Clock },
    ],
  },
  {
    label: 'Household',
    items: [
      { href: '/app/household', label: 'Members & invite', icon: Users },
      { href: '/app/settings', label: 'Settings', icon: Settings },
    ],
  },
]

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'P'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function SidebarContent({
  householdName,
  userName,
  email,
  role,
  onNavigate,
}: {
  householdName: string
  userName: string
  email: string
  role: string
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
      onNavigate?.()
      router.push('/auth/login')
      router.refresh()
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="flex h-full flex-col bg-forest text-ivory">
      <div className="flex items-center gap-2.5 px-5 pt-6 pb-5">
        <BrandMark />
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-semibold">Power at Home</p>
          <p className="truncate text-xs text-ivory/55">{householdName}</p>
        </div>
      </div>

      <nav aria-label="App navigation" className="flex-1 overflow-y-auto px-3 pb-2">
        {NAV_GROUPS.map((group, groupIndex) => (
          <div key={group.label} className={groupIndex === 0 ? '' : 'mt-5'}>
            <p className="px-3 pb-1.5 text-[10px] font-semibold tracking-[0.16em] text-ivory/40 uppercase">
              {group.label}
            </p>
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active =
                  item.href === '/app' ? pathname === '/app' : pathname.startsWith(item.href)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-lime/60 focus-visible:outline-none',
                        active
                          ? 'bg-lime font-semibold text-forest'
                          : 'text-ivory/70 hover:bg-ivory/10 hover:text-ivory',
                      )}
                    >
                      <item.icon className="size-4" aria-hidden="true" />
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="m-3 rounded-2xl bg-ivory/[0.06] p-3 ring-1 ring-ivory/10">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-lime font-display text-xs font-bold text-forest">
            {initialsOf(userName)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ivory">{userName}</p>
            <p className="truncate text-xs text-ivory/55">{email}</p>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="rounded-full bg-ivory/10 px-2 py-0.5 text-[11px] font-medium text-ivory/70 capitalize">
            {role}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            disabled={signingOut}
            className="h-7 text-ivory/75 hover:bg-ivory/10 hover:text-ivory"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            {signingOut ? 'Signing out…' : 'Sign out'}
          </Button>
        </div>
      </div>
    </div>
  )
}

export function AppShell({
  householdName,
  userName,
  email,
  role,
  children,
}: {
  householdName: string
  userName: string
  email: string
  role: string
  children: React.ReactNode
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-svh bg-background lg:flex">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 lg:block">
        <SidebarContent
          householdName={householdName}
          userName={userName}
          email={email}
          role={role}
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border/70 bg-background/90 px-4 backdrop-blur lg:hidden">
          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              className="size-9"
            >
              <Menu className="size-5" aria-hidden="true" />
            </Button>
            <span className="font-display text-sm font-semibold text-forest">
              Power at Home
            </span>
          </div>
          <span className="max-w-36 truncate text-xs text-subtle">{householdName}</span>
        </header>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent
            side="left"
            showCloseButton={false}
            className="w-72 border-0 bg-forest p-0 text-ivory sm:max-w-xs"
          >
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <SheetDescription className="sr-only">
              Move between Power at Home sections.
            </SheetDescription>
            <SidebarContent
              householdName={householdName}
              userName={userName}
              email={email}
              role={role}
              onNavigate={() => setMobileOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  )
}
