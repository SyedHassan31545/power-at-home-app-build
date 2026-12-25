'use client'

import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { CalendarClock, Clock, Lightbulb, Pencil, Plus, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { apiRequest } from '@/lib/api'
import {
  addDays,
  formatDate,
  formatTime,
  isoToLocalInput,
  localInputToIso,
  todayInKarachi,
} from '@/lib/dates'
import { formatNumber } from '@/lib/format'
import type { LoadSheddingSchedule } from '@/lib/types'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { FormError, FormField, inputBaseClass } from '@/components/shared/form-field'
import {
  EmptyState,
  PageHeader,
  SectionCard,
  StatCard,
} from '@/components/shared/ui-bits'

export interface LoadSheddingInitial {
  schedules: LoadSheddingSchedule[]
  nowIso: string
  coolingMonthlyKwh: number
}

type Row = Record<string, unknown>

function mapScheduleRow(row: Row): LoadSheddingSchedule {
  return {
    id: String(row.id),
    household_id: String(row.household_id),
    title: String(row.title),
    area_note: (row.area_note as string | null) ?? null,
    starts_at: String(row.starts_at),
    ends_at: String(row.ends_at),
    notes: (row.notes as string | null) ?? null,
    source: String(row.source ?? 'manual'),
    created_by: String(row.created_by ?? ''),
    created_at: String(row.created_at),
    updated_at: String(row.updated_at ?? row.created_at ?? ''),
  }
}

interface SlotPayload {
  title: string
  area_note: string | null
  starts_at: string
  ends_at: string
  notes: string | null
}

function SlotDialog({
  open,
  onOpenChange,
  slot,
  defaultDate,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  slot: LoadSheddingSchedule | null
  defaultDate: string
  onSubmit: (payload: SlotPayload) => Promise<void>
}) {
  const [busy, setBusy] = useState(false)

  const handleOpenChange = (next: boolean) => {
    if (busy) return
    if (!next) setBusy(false)
    onOpenChange(next)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {open ? (
        <SlotFormBody
          slot={slot}
          defaultDate={defaultDate}
          onSubmit={onSubmit}
          busy={busy}
          onBusyChange={setBusy}
          onClose={() => handleOpenChange(false)}
        />
      ) : null}
    </Dialog>
  )
}

function SlotFormBody({
  slot,
  defaultDate,
  onSubmit,
  busy,
  onBusyChange,
  onClose,
}: {
  slot: LoadSheddingSchedule | null
  defaultDate: string
  onSubmit: (payload: SlotPayload) => Promise<void>
  busy: boolean
  onBusyChange: (busy: boolean) => void
  onClose: () => void
}) {
  const [initial] = useState(() =>
    slot
      ? {
          title: slot.title,
          areaNote: slot.area_note ?? '',
          startsAt: isoToLocalInput(slot.starts_at),
          endsAt: isoToLocalInput(slot.ends_at),
          notes: slot.notes ?? '',
        }
      : {
          title: 'Load shedding',
          areaNote: '',
          startsAt: `${defaultDate}T18:00`,
          endsAt: `${defaultDate}T19:00`,
          notes: '',
        },
  )
  const [title, setTitle] = useState(initial.title)
  const [areaNote, setAreaNote] = useState(initial.areaNote)
  const [startsAt, setStartsAt] = useState(initial.startsAt)
  const [endsAt, setEndsAt] = useState(initial.endsAt)
  const [notes, setNotes] = useState(initial.notes)
  const [error, setError] = useState<string | null>(null)

  const durationHint = (() => {
    const startIso = localInputToIso(startsAt)
    const endIso = localInputToIso(endsAt)
    if (!startIso || !endIso) return null
    const hours = (Date.parse(endIso) - Date.parse(startIso)) / 3_600_000
    if (!Number.isFinite(hours) || hours <= 0) return null
    return `${formatNumber(hours, 1)} hour${hours === 1 ? '' : 's'} long`
  })()

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    if (title.trim().length < 1) {
      setError('Give this slot a title, such as “Block A feeder”.')
      return
    }
    const startIso = localInputToIso(startsAt)
    const endIso = localInputToIso(endsAt)
    if (!startIso || !endIso) {
      setError('Enter both the start and end date and time.')
      return
    }
    if (Date.parse(endIso) <= Date.parse(startIso)) {
      setError('The end time must be after the start time.')
      return
    }
    onBusyChange(true)
    try {
      await onSubmit({
        title: title.trim(),
        area_note: areaNote.trim() || null,
        starts_at: startIso,
        ends_at: endIso,
        notes: notes.trim() || null,
      })
      onClose()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save this slot.')
    } finally {
      onBusyChange(false)
    }
  }

  return (
    <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{slot ? 'Edit load shedding slot' : 'Add a load shedding slot'}</DialogTitle>
          <DialogDescription>
            Times are in Pakistan Standard Time (Karachi).
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="mt-1 flex flex-col gap-4" noValidate>
          <FormField label="Title" htmlFor="slot-title">
            <Input
              id="slot-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Block A feeder"
              maxLength={80}
              className={inputBaseClass}
              required
            />
          </FormField>
          <FormField label="Area note (optional)" htmlFor="slot-area">
            <Input
              id="slot-area"
              value={areaNote}
              onChange={(event) => setAreaNote(event.target.value)}
              placeholder="Street 4 – 7"
              maxLength={120}
              className={inputBaseClass}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Starts" htmlFor="slot-start">
              <Input
                id="slot-start"
                type="datetime-local"
                value={startsAt}
                onChange={(event) => setStartsAt(event.target.value)}
                className={inputBaseClass}
                required
              />
            </FormField>
            <FormField label="Ends" htmlFor="slot-end" hint={durationHint ?? undefined}>
              <Input
                id="slot-end"
                type="datetime-local"
                value={endsAt}
                onChange={(event) => setEndsAt(event.target.value)}
                className={inputBaseClass}
                required
              />
            </FormField>
          </div>
          <FormField label="Notes (optional)" htmlFor="slot-notes">
            <Input
              id="slot-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Usually restored early on Fridays"
              maxLength={240}
              className={inputBaseClass}
            />
          </FormField>
          <FormError message={error} />
          <DialogFooter className="-mx-4 -mb-4 mt-1">
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-xl"
              onClick={onClose}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button type="submit" className="h-9 rounded-xl px-4" disabled={busy}>
              {busy ? 'Saving…' : slot ? 'Save changes' : 'Add slot'}
            </Button>
          </DialogFooter>
        </form>
    </DialogContent>
  )
}

export function LoadSheddingView({ initial }: { initial: LoadSheddingInitial }) {
  const router = useRouter()
  const [schedules, setSchedules] = useState<LoadSheddingSchedule[]>(initial.schedules)
  const [dialog, setDialog] = useState<{ open: boolean; slot: LoadSheddingSchedule | null }>({
    open: false,
    slot: null,
  })
  const [deleting, setDeleting] = useState<LoadSheddingSchedule | null>(null)

  const today = todayInKarachi()
  const nowMs = useMemo(() => Date.parse(initial.nowIso), [initial.nowIso])

  const refreshList = async () => {
    const rows = await apiRequest<Row[]>('/load-shedding')
    setSchedules(
      rows
        .map(mapScheduleRow)
        .sort((a, b) => a.starts_at.localeCompare(b.starts_at)),
    )
  }

  const upcoming = useMemo(
    () =>
      schedules
        .filter((slot) => Date.parse(slot.ends_at) >= nowMs)
        .sort((a, b) => a.starts_at.localeCompare(b.starts_at)),
    [schedules, nowMs],
  )
  const past = useMemo(
    () =>
      schedules
        .filter((slot) => Date.parse(slot.ends_at) < nowMs)
        .sort((a, b) => b.starts_at.localeCompare(a.starts_at)),
    [schedules, nowMs],
  )

  const groups = useMemo(() => {
    const result: { key: string; label: string; items: LoadSheddingSchedule[] }[] = []
    for (const slot of upcoming) {
      const key = todayInKarachi(new Date(slot.starts_at))
      const existing = result.find((group) => group.key === key)
      if (existing) {
        existing.items.push(slot)
      } else {
        const label =
          key === today
            ? 'Today'
            : key === addDays(today, 1)
              ? 'Tomorrow'
              : formatDate(key, { weekday: 'long', year: undefined })
        result.push({ key, label, items: [slot] })
      }
    }
    return result
  }, [upcoming, today])

  const handleSubmitSlot = async (payload: SlotPayload) => {
    if (dialog.slot) {
      await apiRequest(`/load-shedding/${dialog.slot.id}`, { method: 'PATCH', body: payload })
      toast.success('Slot updated')
    } else {
      await apiRequest('/load-shedding', { method: 'POST', body: payload })
      toast.success('Slot added')
    }
    await refreshList()
    router.refresh()
  }

  const handleDeleteSlot = async () => {
    if (!deleting) return
    try {
      await apiRequest(`/load-shedding/${deleting.id}`, { method: 'DELETE' })
      setSchedules((current) => current.filter((slot) => slot.id !== deleting.id))
      toast.success('Slot removed')
      router.refresh()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Could not remove this slot.')
    }
  }

  const nextSlot = upcoming[0] ?? null
  const coolingDaily = initial.coolingMonthlyKwh / 30
  const totalUpcomingHours = upcoming.reduce(
    (sum, slot) => sum + (Date.parse(slot.ends_at) - Date.parse(slot.starts_at)) / 3_600_000,
    0,
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Load shedding planner"
        description="Keep your feeder's outage slots in one place so cooking, cooling and charging plan around them."
        actions={
          <Button
            type="button"
            size="lg"
            onClick={() => setDialog({ open: true, slot: null })}
            className="h-10 rounded-xl px-4 font-semibold"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add slot
          </Button>
        }
      />

      <div className="stagger-children grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard
          label="Upcoming slots"
          value={formatNumber(upcoming.length)}
          ticker={{ value: upcoming.length }}
          icon={CalendarClock}
          tone="mint"
          hint={`${formatNumber(totalUpcomingHours, 1)} hour${totalUpcomingHours === 1 ? '' : 's'} scheduled`}
        />
        <StatCard
          label="Next outage"
          value={nextSlot ? formatTime(nextSlot.starts_at) : '—'}
          hint={
            nextSlot
              ? todayInKarachi(new Date(nextSlot.starts_at)) === today
                ? 'Today'
                : formatDate(nextSlot.starts_at)
              : 'Nothing scheduled'
          }
          icon={Clock}
          tone="lime"
        />
        <StatCard
          label="Cooling load"
          value={formatNumber(initial.coolingMonthlyKwh, 0)}
          ticker={{ value: initial.coolingMonthlyKwh, decimals: 0 }}
          unit="kWh/mo"
          hint={
            initial.coolingMonthlyKwh > 0
              ? `About ${formatNumber(coolingDaily, 1)} kWh a day`
              : 'Add ACs and fans to your inventory'
          }
          tone="sky"
        />
      </div>

      {initial.coolingMonthlyKwh > 0 ? (
        <div className="flex items-start gap-3 rounded-2xl bg-gradient-to-br from-mint via-mint to-sky/60 p-4 ring-1 ring-primary/10 shadow-[0_22px_50px_-40px_rgba(13,42,37,0.55)]">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-sm">
            <Lightbulb className="size-4.5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-display font-semibold text-foreground">Pre-cool before each slot</p>
            <p className="mt-1 text-sm leading-relaxed text-subtle">
              Cooling is roughly {formatNumber(initial.coolingMonthlyKwh, 0)} kWh a month for
              your household (about {formatNumber(coolingDaily, 1)} kWh a day). Cooling rooms
              20–30 minutes before an outage keeps them comfortable and stops the AC working
              overtime when power returns.
            </p>
          </div>
        </div>
      ) : null}

      <SectionCard
        title="Upcoming outages"
        description="Sorted by start time. Times shown in Pakistan Standard Time."
      >
        {upcoming.length === 0 ? (
          <EmptyState
            icon={CalendarClock}
            title="No upcoming slots"
            description="Add your feeder's schedule — usually printed on the utility bill or shared by the area association."
            action={
              <Button
                type="button"
                onClick={() => setDialog({ open: true, slot: null })}
                className="h-9 rounded-xl px-4"
              >
                <Plus className="size-4" aria-hidden="true" />
                Add a slot
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-6">
            {groups.map((group) => (
              <div key={group.key}>
                <h3 className="text-xs font-semibold tracking-[0.14em] text-subtle uppercase">
                  {group.label}
                </h3>
                <ul className="stagger-children mt-2.5 flex flex-col gap-3">
                  {group.items.map((slot) => {
                    const active =
                      Date.parse(slot.starts_at) <= nowMs && Date.parse(slot.ends_at) >= nowMs
                    const hours =
                      Math.round(
                        ((Date.parse(slot.ends_at) - Date.parse(slot.starts_at)) / 3_600_000) * 10,
                      ) / 10
                    return (
                      <li
                        key={slot.id}
                        className="flex flex-col gap-3 rounded-2xl bg-background p-4 ring-1 ring-foreground/10 transition-all duration-300 hover:-translate-y-0.5 hover:ring-foreground/15 hover:shadow-[0_22px_44px_-32px_rgba(13,42,37,0.45)] sm:flex-row sm:items-start sm:justify-between"
                      >
                        <div className="flex gap-4">
                          <div className="w-[4.5rem] shrink-0 rounded-xl bg-gradient-to-br from-forest to-forest-deep px-2 py-2.5 text-center text-ivory shadow-[0_12px_24px_-16px_rgba(13,42,37,0.8)]">
                            <p className="tabular font-display text-sm font-semibold">
                              {formatTime(slot.starts_at)}
                            </p>
                            <p className="text-[10px] tracking-wide text-ivory/55 uppercase">to</p>
                            <p className="tabular text-xs text-ivory/80">
                              {formatTime(slot.ends_at)}
                            </p>
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-display font-semibold text-foreground">{slot.title}</p>
                              {active ? (
                                <Badge className="bg-lime text-forest hover:bg-lime">
                                  Happening now
                                </Badge>
                              ) : null}
                            </div>
                            <p className="mt-0.5 text-xs text-subtle">
                              {slot.area_note ?? 'Whole area'} · {formatNumber(hours, 1)} h
                            </p>
                            {slot.notes ? (
                              <p className="mt-1.5 text-sm leading-relaxed text-subtle">
                                {slot.notes}
                              </p>
                            ) : null}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Edit ${slot.title}`}
                            onClick={() => setDialog({ open: true, slot })}
                          >
                            <Pencil className="size-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Delete ${slot.title}`}
                            onClick={() => setDeleting(slot)}
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {past.length > 0 ? (
        <details className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <summary className="cursor-pointer list-none font-display text-base font-semibold text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
            Past slots
            <span className="ml-2 text-xs font-normal text-subtle">({past.length})</span>
          </summary>
          <ul className="mt-3 divide-y divide-border/70">
            {past.slice(0, 20).map((slot) => (
              <li key={slot.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{slot.title}</p>
                  <p className="text-xs text-subtle">
                    {formatDate(slot.starts_at)} · {formatTime(slot.starts_at)} –{' '}
                    {formatTime(slot.ends_at)}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Delete ${slot.title} on ${formatDate(slot.starts_at)}`}
                  onClick={() => setDeleting(slot)}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      <SlotDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((current) => ({ ...current, open }))}
        slot={dialog.slot}
        defaultDate={today}
        onSubmit={handleSubmitSlot}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
        title="Remove this slot?"
        description={
          deleting
            ? `“${deleting.title}” on ${formatDate(deleting.starts_at)} will be removed from your planner.`
            : ''
        }
        confirmLabel="Remove slot"
        destructive
        onConfirm={handleDeleteSlot}
      />
    </div>
  )
}
