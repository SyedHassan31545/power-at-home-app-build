'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { Check, Copy, Crown, LogOut, Trash2, UserMinus, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { apiRequest } from '@/lib/api'
import { formatDate } from '@/lib/dates'
import { formatNumber } from '@/lib/format'
import type { Household, HouseholdMember, HouseholdRole } from '@/lib/types'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { FormError, FormField, inputBaseClass } from '@/components/shared/form-field'
import { SelectField } from '@/components/shared/select-field'
import {
  PageHeader,
  SectionCard,
  StatCard,
} from '@/components/shared/ui-bits'

const SIZE_OPTIONS = Array.from({ length: 12 }, (_, index) => {
  const size = index + 1
  return { value: String(size), label: `${size} ${size === 1 ? 'person' : 'people'}` }
})

function initialsOf(name: string | null): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'M'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export interface HouseholdInitial {
  household: Household
  members: HouseholdMember[]
  role: HouseholdRole
  userId: string
  counts: { appliances: number; bills: number; solar: number; schedules: number }
}

export function HouseholdView({ initial }: { initial: HouseholdInitial }) {
  const router = useRouter()
  const { userId, role, counts } = initial
  const isOwner = role === 'owner'

  const [household, setHousehold] = useState<Household>(initial.household)
  const [members, setMembers] = useState<HouseholdMember[]>(initial.members)
  const [name, setName] = useState(initial.household.name)
  const [city, setCity] = useState(initial.household.city ?? '')
  const [size, setSize] = useState(String(initial.household.household_size))
  const [profileError, setProfileError] = useState<string | null>(null)
  const [savingProfile, setSavingProfile] = useState(false)
  const [copied, setCopied] = useState(false)

  const [removing, setRemoving] = useState<HouseholdMember | null>(null)
  const [leaveOpen, setLeaveOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const activeMembers = members.filter((member) => member.status === 'active')
  const leftMembers = members.filter((member) => member.status === 'left')

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(household.invite_code)
      setCopied(true)
      toast.success('Invite code copied')
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error('Could not copy automatically — select the code and copy it.')
    }
  }

  const handleSaveHousehold = async (event: React.FormEvent) => {
    event.preventDefault()
    setProfileError(null)
    if (!isOwner) return
    if (name.trim().length < 2) {
      setProfileError('Household name needs at least 2 characters.')
      return
    }
    setSavingProfile(true)
    try {
      const updated = await apiRequest<Row>(`/households/${household.id}`, {
        method: 'PATCH',
        body: {
          name: name.trim(),
          city: city.trim() || null,
          household_size: Number(size),
        },
      })
      setHousehold((current) => ({
        ...current,
        name: String(updated.name ?? name.trim()),
        city: (updated.city as string | null) ?? (city.trim() || null),
        household_size: Number(updated.household_size ?? size),
      }))
      toast.success('Household updated')
      router.refresh()
    } catch (caught) {
      setProfileError(caught instanceof Error ? caught.message : 'Could not save changes.')
    } finally {
      setSavingProfile(false)
    }
  }

  const handleRemoveMember = async () => {
    if (!removing) return
    try {
      await apiRequest(`/households/${household.id}/members/${removing.user_id}`, {
        method: 'DELETE',
      })
      setMembers((current) =>
        current.map((member) =>
          member.user_id === removing.user_id ? { ...member, status: 'left' } : member,
        ),
      )
      toast.success('Member removed')
      router.refresh()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Could not remove this member.')
    }
  }

  const handleLeave = async () => {
    try {
      await apiRequest('/households/leave', { method: 'POST' })
      toast.success('You left the household')
      router.push('/onboarding')
      router.refresh()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Could not leave the household.')
    }
  }

  const handleDelete = async () => {
    try {
      await apiRequest(`/households/${household.id}`, { method: 'DELETE' })
      toast.success('Household deleted')
      router.push('/onboarding')
      router.refresh()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Could not delete the household.')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Household"
        description="Your household is the shared ledger. Invite family with the code below; everyone logs usage into the same place."
      />

      <div className="stagger-children grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Active members"
          value={formatNumber(activeMembers.length)}
          ticker={{ value: activeMembers.length }}
          icon={Users}
          tone="mint"
        />
        <StatCard
          label="Appliances"
          value={formatNumber(counts.appliances)}
          ticker={{ value: counts.appliances }}
        />
        <StatCard
          label="Bill estimates"
          value={formatNumber(counts.bills)}
          ticker={{ value: counts.bills }}
          tone="sky"
        />
        <StatCard
          label="Solar & outage records"
          value={formatNumber(counts.solar + counts.schedules)}
          ticker={{ value: counts.solar + counts.schedules }}
          tone="lime"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <SectionCard
          title="Invite someone"
          description="Share this code with a family member. They enter it when they join with a code after signing up."
        >
          <div className="flex flex-wrap items-center gap-3">
            <code className="tabular rounded-2xl bg-gradient-to-br from-forest to-forest-deep px-4 py-3 font-mono text-xl font-semibold tracking-[0.3em] text-lime shadow-[0_18px_36px_-22px_rgba(13,42,37,0.8)] ring-1 ring-lime/15">
              {household.invite_code}
            </code>
            <Button
              type="button"
              variant="outline"
              onClick={handleCopyCode}
              className="h-11 rounded-xl bg-card px-4"
            >
              {copied ? (
                <Check className="size-4" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
              {copied ? 'Copied' : 'Copy code'}
            </Button>
          </div>
          <p className="text-xs leading-relaxed text-subtle">
            {isOwner
              ? 'Anyone with this code can join your household and see its appliances, tariffs and estimates. As the owner, you manage members and household details.'
              : 'Anyone with this code can join your household and see its appliances, tariffs and estimates. Only the owner can manage members and household details.'}
          </p>
        </SectionCard>

        <SectionCard
          title="Members"
          description="People with access to this household ledger."
        >
          <ul className="stagger-children divide-y divide-border/70">
            {activeMembers.map((member) => (
              <li
                key={member.user_id}
                className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 transition-colors duration-200 first:pt-1 last:pb-1 hover:bg-surface/60"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-mint font-display text-xs font-bold text-foreground">
                  {initialsOf(member.full_name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 truncate text-sm font-medium text-foreground">
                    {member.full_name ?? 'Household member'}
                    {member.user_id === userId ? (
                      <span className="text-xs font-normal text-subtle">(you)</span>
                    ) : null}
                  </p>
                  <p className="text-xs text-subtle">
                    Joined {member.joined_at ? formatDate(member.joined_at) : '—'}
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className={
                    member.role === 'owner'
                      ? 'border-primary/30 bg-mint text-foreground'
                      : 'border-border bg-card text-subtle'
                  }
                >
                  {member.role === 'owner' ? (
                    <Crown className="size-3" aria-hidden="true" />
                  ) : null}
                  {member.role === 'owner' ? 'Owner' : 'Member'}
                </Badge>
                {isOwner && member.user_id !== userId ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${member.full_name ?? 'member'}`}
                    onClick={() => setRemoving(member)}
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <UserMinus className="size-4" aria-hidden="true" />
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
          {leftMembers.length > 0 ? (
            <p className="text-xs text-subtle">
              {leftMembers.length} former member{leftMembers.length === 1 ? '' : 's'} no longer
              have access.
            </p>
          ) : null}
        </SectionCard>
      </div>

      <SectionCard
        title="Household details"
        description={
          isOwner
            ? 'Update the name, city and how many people live here.'
            : 'Only the household owner can edit these details.'
        }
      >
        <form onSubmit={handleSaveHousehold} className="flex flex-col gap-4" noValidate>
          <div className="grid gap-4 sm:grid-cols-3">
            <FormField label="Household name" htmlFor="household-name">
              <Input
                id="household-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={!isOwner}
                maxLength={80}
                className={inputBaseClass}
                required
              />
            </FormField>
            <FormField label="City" htmlFor="household-city">
              <Input
                id="household-city"
                value={city}
                onChange={(event) => setCity(event.target.value)}
                disabled={!isOwner}
                placeholder="Karachi"
                className={inputBaseClass}
              />
            </FormField>
            <FormField label="People in the house" htmlFor="household-size">
              <SelectField
                id="household-size"
                value={size}
                onChange={setSize}
                options={SIZE_OPTIONS}
                disabled={!isOwner}
              />
            </FormField>
          </div>
          <FormError message={profileError} />
          {isOwner ? (
            <div className="flex justify-end">
              <Button type="submit" className="h-10 rounded-xl px-4" disabled={savingProfile}>
                {savingProfile ? 'Saving…' : 'Save household details'}
              </Button>
            </div>
          ) : null}
        </form>
      </SectionCard>

      <section className="rounded-2xl border border-destructive/25 bg-destructive/[0.04] p-5">
        <h2 className="font-display text-base font-semibold text-destructive">Danger zone</h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-subtle">
          Leaving removes your access but keeps the household for everyone else. Deleting
          removes the household and every appliance, tariff, estimate and schedule in it for
          all members.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setLeaveOpen(true)}
            className="h-10 rounded-xl border-destructive/30 bg-card text-destructive hover:bg-destructive/10"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Leave household
          </Button>
          {isOwner ? (
            <Button
              type="button"
              variant="destructive"
              onClick={() => setDeleteOpen(true)}
              className="h-10 rounded-xl px-4"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Delete household
            </Button>
          ) : null}
        </div>
      </section>

      <ConfirmDialog
        open={removing !== null}
        onOpenChange={(open) => {
          if (!open) setRemoving(null)
        }}
        title={removing ? `Remove ${removing.full_name ?? 'this member'}?` : 'Remove member?'}
        description="They will lose access to this household's appliances, tariffs and estimates. They can rejoin later with the invite code."
        confirmLabel="Remove member"
        destructive
        onConfirm={handleRemoveMember}
      />

      <ConfirmDialog
        open={leaveOpen}
        onOpenChange={setLeaveOpen}
        title="Leave this household?"
        description="You will lose access until you create a new household or join again with a code. The household and its data stay for the remaining members."
        confirmLabel="Leave household"
        destructive
        onConfirm={handleLeave}
      />

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete the whole household?"
        description="Every appliance, tariff plan, bill estimate, solar estimate and load shedding slot in this household will be permanently removed for all members."
        confirmLabel="Delete household"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  )
}

type Row = Record<string, unknown>
