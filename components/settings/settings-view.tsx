'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { KeyRound, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { apiRequest } from '@/lib/api'
import { formatDate } from '@/lib/dates'
import { createClient } from '@/lib/supabase/client'
import type { Profile, UnitPreference } from '@/lib/types'
import { FormError, FormField, inputBaseClass } from '@/components/shared/form-field'
import { SelectField } from '@/components/shared/select-field'
import { PageHeader, SectionCard } from '@/components/shared/ui-bits'
import { ThemeSelector } from '@/components/theme/theme-toggle'

const UNIT_OPTIONS = [
  { value: 'kWh', label: 'kWh (kilowatt-hours)' },
  { value: 'units', label: 'units (as printed on your bill)' },
]

export function SettingsView({
  profile,
  email,
}: {
  profile: Profile | null
  email: string
}) {
  const router = useRouter()

  const [fullName, setFullName] = useState(profile?.full_name ?? '')
  const [phone, setPhone] = useState(profile?.phone ?? '')
  const [city, setCity] = useState(profile?.city ?? '')
  const [units, setUnits] = useState<UnitPreference>(profile?.preferred_units ?? 'kWh')
  const [profileError, setProfileError] = useState<string | null>(null)
  const [savingProfile, setSavingProfile] = useState(false)

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [savingPassword, setSavingPassword] = useState(false)

  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault()
    setProfileError(null)
    if (fullName.trim().length < 1) {
      setProfileError('Enter your name.')
      return
    }
    setSavingProfile(true)
    try {
      await apiRequest('/profile', {
        method: 'PATCH',
        body: {
          full_name: fullName.trim(),
          phone: phone.trim() || null,
          city: city.trim() || null,
          preferred_units: units,
        },
      })
      toast.success('Profile saved')
      router.refresh()
    } catch (caught) {
      setProfileError(caught instanceof Error ? caught.message : 'Could not save your profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async (event: React.FormEvent) => {
    event.preventDefault()
    setPasswordError(null)
    if (password.length < 8) {
      setPasswordError('Use a password with at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setPasswordError('The two passwords do not match.')
      return
    }
    setSavingPassword(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.updateUser({ password })
      if (error) {
        const { code, status } = error as { code?: string; status?: number }
        if (code === 'weak_password' || code === 'weak_password_too_short') {
          setPasswordError(
            'Choose a stronger password — at least 8 characters with a mix of letters and numbers.',
          )
        } else if (code === 'same_password') {
          setPasswordError('That is already your current password. Choose a new one.')
        } else if (status === 429) {
          setPasswordError('Too many attempts. Please wait a moment and try again.')
        } else {
          setPasswordError('Could not update your password. Please try again.')
        }
        return
      }
      toast.success('Password updated')
      setPassword('')
      setConfirmPassword('')
    } catch (caught) {
      console.error('[v0] Password update failed:', caught)
      setPasswordError('Something went wrong. Please try again.')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Settings"
        description="Your profile, how units are labelled across the app, and your password."
      />

      <SectionCard
        title="Appearance"
        description="Switch between Light and Dark Mode, or let Power at Home follow your device. The choice is remembered on this browser."
      >
        <ThemeSelector />
      </SectionCard>

      <div className="stagger-children grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        <SectionCard
          title="Profile"
          description="Shown to other members of your household."
        >
          <form onSubmit={handleSaveProfile} className="flex flex-col gap-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Full name" htmlFor="settings-name">
                <Input
                  id="settings-name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  autoComplete="name"
                  maxLength={120}
                  className={inputBaseClass}
                  required
                />
              </FormField>
              <FormField label="Phone (optional)" htmlFor="settings-phone">
                <Input
                  id="settings-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  autoComplete="tel"
                  placeholder="0300 1234567"
                  maxLength={30}
                  className={inputBaseClass}
                />
              </FormField>
              <FormField label="City (optional)" htmlFor="settings-city">
                <Input
                  id="settings-city"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder="Lahore"
                  maxLength={80}
                  className={inputBaseClass}
                />
              </FormField>
              <FormField
                label="Energy unit label"
                htmlFor="settings-units"
                hint="How kWh is shown across your dashboard and estimates."
              >
                <SelectField
                  id="settings-units"
                  value={units}
                  onChange={(value) => setUnits(value as UnitPreference)}
                  options={UNIT_OPTIONS}
                />
              </FormField>
            </div>
            <FormError message={profileError} />
            <div className="flex justify-end">
              <Button type="submit" className="h-10 rounded-xl px-4" disabled={savingProfile}>
                <Save className="size-4" aria-hidden="true" />
                {savingProfile ? 'Saving…' : 'Save profile'}
              </Button>
            </div>
          </form>
        </SectionCard>

        <div className="stagger-children flex flex-col gap-5">
          <SectionCard
            title="Account"
            description="The email you sign in with."
          >
            <dl className="grid gap-3 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-subtle">Email</dt>
                <dd className="truncate font-medium text-foreground">{email}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-subtle">Member since</dt>
                <dd className="text-foreground">
                  {profile?.created_at ? formatDate(profile.created_at) : '—'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-subtle">Currency</dt>
                <dd className="text-foreground">PKR (Rs)</dd>
              </div>
            </dl>
          </SectionCard>

          <SectionCard
            title="Change password"
            description="Use at least 8 characters. You stay signed in on this device."
          >
            <form onSubmit={handleChangePassword} className="flex flex-col gap-4" noValidate>
              <FormField label="New password" htmlFor="settings-password">
                <Input
                  id="settings-password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={inputBaseClass}
                />
              </FormField>
              <FormField label="Confirm new password" htmlFor="settings-confirm">
                <Input
                  id="settings-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className={inputBaseClass}
                />
              </FormField>
              <FormError message={passwordError} />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  variant="outline"
                  className="h-10 rounded-xl bg-card px-4"
                  disabled={savingPassword}
                >
                  <KeyRound className="size-4" aria-hidden="true" />
                  {savingPassword ? 'Updating…' : 'Update password'}
                </Button>
              </div>
            </form>
          </SectionCard>
        </div>
      </div>
    </div>
  )
}
