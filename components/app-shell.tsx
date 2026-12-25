'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { motion } from 'motion/react'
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
import { PageTransition } from '@/components/motion/page-transition'
import { ThemeToggle } from '@/components/theme/theme-toggle'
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
  scope,
  onNavigate,
}: {
  householdName: string
  userName: string
  email: string
  role: string
  scope: 'desktop' | 'mobile'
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
    <div className="relative flex h-full flex-col overflow-hidden bg-gradient-to-b from-forest to-forest-deep text-ivory">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #f6faf7 1px, transparent 1px), linear-gradient(to bottom, #f6faf7 1px, transparent 1px)',
          backgroundSize: '44px 44px',
          maskImage: 'linear-gradient(to bottom, black, transparent 65%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black, transparent 65%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 size-48 rounded-full border border-lime/15"
      />

      <div className="relative flex items-center justify-between gap-3 px-5 pt-6 pb-5">
        <div className="flex min-w-0 items-center gap-3">
          <BrandMark />
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-semibold tracking-tight">
              Power at Home
            </p>
            <p className="truncate text-xs text-ivory/50">{householdName}</p>
          </div>
        </div>
        <ThemeToggle tone="onDark" />
      </div>

      <nav aria-label="App navigation" className="relative flex-1 overflow-y-auto px-3 pb-2">
        {NAV_GROUPS.map((group, groupIndex) => (
          <div key={group.label} className={groupIndex === 0 ? '' : 'mt-5'}>
            <p className="px-3 pb-1.5 text-[10px] font-semibold tracking-[0.18em] text-ivory/35 uppercase">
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
                        'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-200 focus-visible:ring-3 focus-visible:ring-lime/60 focus-visible:outline-none',
                        active ? 'text-forest' : 'text-ivory/65 hover:bg-ivory/[0.07] hover:text-ivory',
                      )}
                    >
                      {active ? (
                        <motion.span
                          layoutId={`sidebar-active-${scope}`}
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className="absolute inset-0 rounded-xl bg-lime shadow-[0_14px_28px_-16px_rgba(221,241,124,0.9)]"
                          aria-hidden="true"
                        />
                      ) : null}
                      <item.icon
                        className={cn(
                          'relative size-4 transition-transform duration-200',
                          active ? 'scale-110' : 'group-hover:scale-105',
                        )}
                        aria-hidden="true"
                      />
                      <span className={cn('relative', active ? 'font-semibold' : '')}>
                        {item.label}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="relative m-3 rounded-2xl bg-ivory/[0.06] p-3 ring-1 ring-ivory/10 backdrop-blur-sm">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-lime to-brand-mint font-display text-xs font-bold text-forest">
            {initialsOf(userName)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ivory">{userName}</p>
            <p className="truncate text-xs text-ivory/50">{email}</p>
          </div>
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2">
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
          scope="desktop"
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border/70 bg-background/85 px-4 backdrop-blur-xl lg:hidden">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              className="size-9 rounded-xl"
            >
              <Menu className="size-5" aria-hidden="true" />
            </Button>
            <BrandMark className="size-7 rounded-lg" />
            <span className="font-display text-sm font-semibold tracking-tight text-foreground">
              Power at Home
            </span>
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <span className="max-w-28 truncate text-xs text-subtle">{householdName}</span>
            <ThemeToggle />
          </div>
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
              scope="mobile"
              onNavigate={() => setMobileOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <main
          id="main"
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-9"
        >
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </div>
  )
}
