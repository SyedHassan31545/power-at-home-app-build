'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { House, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { apiRequest } from '@/lib/api'
import { FormError, FormField, inputBaseClass } from '@/components/shared/form-field'
import { SelectField } from '@/components/shared/select-field'

const SIZE_OPTIONS = Array.from({ length: 12 }, (_, index) => {
  const size = index + 1
  return { value: String(size), label: `${size} ${size === 1 ? 'person' : 'people'}` }
})

export function OnboardingFlow({
  defaultName,
  defaultCity,
  email,
}: {
  defaultName: string
  defaultCity: string
  email: string
}) {
  const router = useRouter()
  const [tab, setTab] = useState('create')

  const [name, setName] = useState(defaultName)
  const [householdName, setHouseholdName] = useState('')
  const [city, setCity] = useState(defaultCity)
  const [size, setSize] = useState('4')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState<'create' | 'join' | null>(null)

  const finish = () => {
    router.push('/app')
    router.refresh()
  }

  const saveNameIfNeeded = async () => {
    const trimmed = name.trim()
    if (!trimmed || trimmed === defaultName) return
    await apiRequest('/profile', {
      method: 'PATCH',
      body: {
        full_name: trimmed,
        phone: null,
        city: city.trim() || null,
        preferred_units: 'kWh',
      },
    })
  }

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    if (name.trim().length < 2) {
      setError('Enter your name so your household can recognise you.')
      return
    }
    if (householdName.trim().length < 2) {
      setError('Give your household a name — for example “Khan House”.')
      return
    }
    setLoading('create')
    try {
      await saveNameIfNeeded()
      await apiRequest('/households', {
        method: 'POST',
        body: {
          name: householdName.trim(),
          city: city.trim() || null,
          household_size: Number(size),
        },
      })
      toast.success('Household created')
      finish()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not create your household.')
      setLoading(null)
    }
  }

  const handleJoin = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    if (name.trim().length < 2) {
      setError('Enter your name so your household can recognise you.')
      return
    }
    if (code.trim().length < 4) {
      setError('Enter the invite code from the household owner.')
      return
    }
    setLoading('join')
    try {
      await saveNameIfNeeded()
      await apiRequest('/households/join', {
        method: 'POST',
        body: { code: code.trim() },
      })
      toast.success('You joined the household')
      finish()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not join that household.')
      setLoading(null)
    }
  }

  return (
    <div className="w-full max-w-xl">
      <Tabs value={tab} onValueChange={(value) => { setTab(String(value)); setError(null) }}>
        <TabsList className="h-10 w-full rounded-xl bg-surface p-1">
          <TabsTrigger value="create" className="h-full gap-1.5">
            <House className="size-4" aria-hidden="true" />
            Create a household
          </TabsTrigger>
          <TabsTrigger value="join" className="h-full gap-1.5">
            <UserPlus className="size-4" aria-hidden="true" />
            Join with a code
          </TabsTrigger>
        </TabsList>

        <TabsContent value="create" className="mt-5">
          <form onSubmit={handleCreate} className="flex flex-col gap-4" noValidate>
            <FormField label="Your name" htmlFor="onboarding-name">
              <Input
                id="onboarding-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ayesha Khan"
                autoComplete="name"
                className={inputBaseClass}
                required
              />
            </FormField>

            <FormField
              label="Household name"
              htmlFor="onboarding-household"
              hint="Members will see this name when they join."
            >
              <Input
                id="onboarding-household"
                value={householdName}
                onChange={(event) => setHouseholdName(event.target.value)}
                placeholder="Khan House"
                className={inputBaseClass}
                required
              />
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="City (optional)" htmlFor="onboarding-city">
                <Input
                  id="onboarding-city"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder="Karachi"
                  className={inputBaseClass}
                />
              </FormField>
              <FormField label="People in the house" htmlFor="onboarding-size">
                <SelectField
                  id="onboarding-size"
                  value={size}
                  onChange={setSize}
                  options={SIZE_OPTIONS}
                />
              </FormField>
            </div>

            <FormError message={error} />

            <Button
              type="submit"
              size="lg"
              className="h-11 w-full text-sm"
              disabled={loading !== null}
            >
              {loading === 'create' ? 'Creating household…' : 'Create household'}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="join" className="mt-5">
          <form onSubmit={handleJoin} className="flex flex-col gap-4" noValidate>
            <FormField
              label="Invite code"
              htmlFor="onboarding-code"
              hint="Ask the household owner for the six-character code on their Household page."
            >
              <Input
                id="onboarding-code"
                value={code}
                onChange={(event) => setCode(event.target.value.toUpperCase())}
                placeholder="ABC123"
                autoCapitalize="characters"
                autoComplete="off"
                className={`${inputBaseClass} font-mono tracking-[0.2em] uppercase`}
                required
              />
            </FormField>

            <FormField label="Your name" htmlFor="onboarding-join-name">
              <Input
                id="onboarding-join-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ayesha Khan"
                autoComplete="name"
                className={inputBaseClass}
                required
              />
            </FormField>

            <FormError message={error} />

            <Button
              type="submit"
              size="lg"
              className="h-11 w-full text-sm"
              disabled={loading !== null}
            >
              {loading === 'join' ? 'Joining household…' : 'Join household'}
            </Button>
          </form>
        </TabsContent>
      </Tabs>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Signed in as <span className="font-medium text-foreground">{email}</span>
      </p>
    </div>
  )
}
