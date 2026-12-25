'use client'

import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Pencil, Plus, Plug, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { apiRequest } from '@/lib/api'
import { usageEntryKwh } from '@/lib/calc/energy'
import { formatDate } from '@/lib/dates'
import { formatKwh, formatNumber, formatWatts } from '@/lib/format'
import type { UnitPreference } from '@/lib/types'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { FormError, FormField, inputBaseClass } from '@/components/shared/form-field'
import { SelectField } from '@/components/shared/select-field'
import {
  CategoryIcon,
  EmptyState,
  PageHeader,
  SectionCard,
  StatCard,
} from '@/components/shared/ui-bits'
import {
  ApplianceFormDialog,
  type ApplianceCategoryOption,
  type AppliancePayload,
  type EditableAppliance,
} from './appliance-form-dialog'

interface ApplianceItem extends EditableAppliance {
  categoryName: string
  categoryIcon: string
  dailyKwh: number
  monthlyKwh: number
}

interface UsageEntryItem {
  id: string
  applianceId: string
  applianceName: string
  entryDate: string
  hours: number
  quantity: number
  kwh: number
}

interface AppliancesInitial {
  unitPreference: UnitPreference
  categories: ApplianceCategoryOption[]
  appliances: ApplianceItem[]
  usageEntries: UsageEntryItem[]
  today: string
}

type Row = Record<string, unknown>

function mapAppliance(row: Row, fallbackCategory?: ApplianceCategoryOption): ApplianceItem {
  const category = (row.category ?? {}) as Row
  const watts = Number(row.watts)
  const quantity = Number(row.quantity)
  const dailyHours = Number(row.daily_hours)
  return {
    id: String(row.id),
    name: String(row.name),
    categoryId: String(row.category_id),
    categoryName: String(category.name ?? fallbackCategory?.name ?? 'Other'),
    categoryIcon: String(category.icon ?? fallbackCategory?.icon ?? 'plug'),
    watts,
    quantity,
    dailyHours,
    dailyKwh: Math.round(((watts * dailyHours * quantity) / 1000) * 100) / 100,
    monthlyKwh: Math.round(((watts * dailyHours * quantity * 30) / 1000) * 100) / 100,
  }
}

function mapEntry(row: Row, appliances: ApplianceItem[]): UsageEntryItem {
  const appliance = (row.appliance ?? {}) as Row
  const applianceId = String(row.appliance_id)
  const local = appliances.find((item) => item.id === applianceId)
  const watts = Number(appliance.watts ?? local?.watts ?? 0)
  const hours = Number(row.hours)
  const quantity = Number(row.quantity)
  return {
    id: String(row.id),
    applianceId,
    applianceName: String(appliance.name ?? local?.name ?? 'Appliance'),
    entryDate: String(row.entry_date),
    hours,
    quantity,
    kwh: usageEntryKwh(watts, hours, quantity),
  }
}

export function AppliancesView({ initial }: { initial: AppliancesInitial }) {
  const router = useRouter()
  const { categories, today, unitPreference } = initial

  const [appliances, setAppliances] = useState<ApplianceItem[]>(initial.appliances)
  const [entries, setEntries] = useState<UsageEntryItem[]>(initial.usageEntries)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ApplianceItem | null>(null)
  const [deleting, setDeleting] = useState<ApplianceItem | null>(null)

  const [logApplianceId, setLogApplianceId] = useState(initial.appliances[0]?.id ?? '')
  const [logDate, setLogDate] = useState(today)
  const [logHours, setLogHours] = useState('')
  const [logQuantity, setLogQuantity] = useState('1')
  const [logError, setLogError] = useState<string | null>(null)
  const [logging, setLogging] = useState(false)
  const [deletingEntry, setDeletingEntry] = useState<UsageEntryItem | null>(null)

  const totalMonthly = useMemo(
    () => Math.round(appliances.reduce((sum, item) => sum + item.monthlyKwh, 0) * 100) / 100,
    [appliances],
  )
  const totalDaily = Math.round((totalMonthly / 30) * 100) / 100

  const openAdd = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (appliance: ApplianceItem) => {
    setEditing(appliance)
    setFormOpen(true)
  }

  const handleSubmitAppliance = async (payload: AppliancePayload) => {
    const fallbackCategory = categories.find((category) => category.id === payload.category_id)
    if (editing) {
      const row = await apiRequest<Row>(`/appliances/${editing.id}`, {
        method: 'PATCH',
        body: payload,
      })
      const updated = mapAppliance(row, fallbackCategory)
      setAppliances((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      )
      toast.success('Appliance updated')
    } else {
      const row = await apiRequest<Row>('/appliances', { method: 'POST', body: payload })
      const created = mapAppliance(row, fallbackCategory)
      setAppliances((current) => [...current, created])
      if (!logApplianceId) {
        setLogApplianceId(created.id)
        setLogQuantity(String(created.quantity))
      }
      toast.success('Appliance added')
    }
    router.refresh()
  }

  const handleDeleteAppliance = async () => {
    if (!deleting) return
    try {
      await apiRequest(`/appliances/${deleting.id}`, { method: 'DELETE' })
      setAppliances((current) => current.filter((item) => item.id !== deleting.id))
      setEntries((current) => current.filter((entry) => entry.applianceId !== deleting.id))
      if (logApplianceId === deleting.id) {
        const next = appliances.find((item) => item.id !== deleting.id)
        setLogApplianceId(next?.id ?? '')
      }
      toast.success('Appliance deleted')
      router.refresh()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Could not delete this appliance.')
    }
  }

  const selectedLogAppliance = appliances.find((item) => item.id === logApplianceId)

  const handleLogApplianceChange = (nextId: string) => {
    setLogApplianceId(nextId)
    const next = appliances.find((item) => item.id === nextId)
    if (next) setLogQuantity(String(next.quantity))
  }

  const handleLogUsage = async (event: React.FormEvent) => {
    event.preventDefault()
    setLogError(null)
    if (!logApplianceId) {
      setLogError('Add an appliance before logging usage.')
      return
    }
    const hoursValue = Number(logHours)
    const quantityValue = Number(logQuantity)
    if (!Number.isFinite(hoursValue) || hoursValue < 0 || hoursValue > 24) {
      setLogError('Hours must be between 0 and 24.')
      return
    }
    if (!Number.isInteger(quantityValue) || quantityValue < 1 || quantityValue > 100) {
      setLogError('Quantity must be a whole number between 1 and 100.')
      return
    }
    if (!logDate || logDate > today) {
      setLogError('Choose today or an earlier date.')
      return
    }

    setLogging(true)
    try {
      const row = await apiRequest<Row>('/usage', {
        method: 'POST',
        body: {
          appliance_id: logApplianceId,
          entry_date: logDate,
          hours: hoursValue,
          quantity: quantityValue,
        },
      })
      const saved = mapEntry(row, appliances)
      setEntries((current) => {
        const withoutSame = current.filter(
          (entry) =>
            !(entry.applianceId === saved.applianceId && entry.entryDate === saved.entryDate),
        )
        return [saved, ...withoutSame].sort((a, b) => b.entryDate.localeCompare(a.entryDate))
      })
      setLogHours('')
      toast.success(
        `${saved.applianceName}: ${formatNumber(saved.kwh, 2)} kWh logged for ${formatDate(saved.entryDate)}`,
      )
      router.refresh()
    } catch (caught) {
      setLogError(caught instanceof Error ? caught.message : 'Could not save this usage log.')
    } finally {
      setLogging(false)
    }
  }

  const handleDeleteEntry = async () => {
    if (!deletingEntry) return
    try {
      await apiRequest(`/usage/${deletingEntry.id}`, { method: 'DELETE' })
      setEntries((current) => current.filter((entry) => entry.id !== deletingEntry.id))
      toast.success('Usage log removed')
      router.refresh()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Could not remove this log.')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Appliances"
        description="Tell Power at Home what runs in your home. Wattage × quantity × daily hours becomes your monthly estimate."
        actions={
          <Button
            type="button"
            size="lg"
            onClick={openAdd}
            className="h-10 rounded-xl px-4 font-semibold"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add appliance
          </Button>
        }
      />

      <div className="stagger-children grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Appliances tracked"
          value={formatNumber(appliances.length)}
          ticker={{ value: appliances.length }}
          icon={Plug}
          tone="mint"
          hint="Across your whole household"
        />
        <StatCard
          label="Estimated daily"
          value={formatNumber(totalDaily, 2)}
          ticker={{ value: totalDaily, decimals: 2 }}
          unit="kWh"
          tone="sky"
        />
        <StatCard
          label="Estimated monthly"
          value={formatNumber(totalMonthly, 1)}
          ticker={{ value: totalMonthly, decimals: 1 }}
          unit={unitPreference === 'units' ? 'units' : 'kWh'}
          tone="lime"
        />
        <StatCard
          label="Usage logs saved"
          value={formatNumber(entries.length)}
          ticker={{ value: entries.length }}
          hint="Most recent 60 shown below"
        />
      </div>

      <section aria-labelledby="inventory-heading" className="flex flex-col gap-4">
        <h2 id="inventory-heading" className="font-display text-lg font-semibold text-foreground">
          Your inventory
        </h2>

        {appliances.length === 0 ? (
          <EmptyState
            icon={Plug}
            title="No appliances yet"
            description="Start with the heavy hitters — AC, refrigerator, water heater — then add fans, lights and small appliances."
            action={
              <Button type="button" onClick={openAdd} className="h-9 rounded-xl px-4">
                <Plus className="size-4" aria-hidden="true" />
                Add your first appliance
              </Button>
            }
          />
        ) : (
          <ul className="stagger-children grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {appliances.map((appliance) => (
              <li
                key={appliance.id}
                className="flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 shadow-[0_20px_44px_-38px_rgba(13,42,37,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:ring-foreground/15 hover:shadow-[0_24px_48px_-30px_rgba(13,42,37,0.45)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-mint text-primary">
                      <CategoryIcon name={appliance.categoryIcon} className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display font-semibold text-foreground">
                        {appliance.name}
                      </p>
                      <p className="text-xs text-subtle">{appliance.categoryName}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Edit ${appliance.name}`}
                      onClick={() => openEdit(appliance)}
                    >
                      <Pencil className="size-3.5" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete ${appliance.name}`}
                      onClick={() => setDeleting(appliance)}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                <p className="text-xs text-subtle">
                  {formatWatts(appliance.watts)} × {appliance.quantity} ·{' '}
                  {formatNumber(appliance.dailyHours, 1)} h/day
                </p>

                <div className="flex items-end justify-between gap-3 border-t border-border/70 pt-3">
                  <div>
                    <p className="tabular font-display text-xl font-semibold text-foreground">
                      {formatKwh(appliance.monthlyKwh, unitPreference)}
                    </p>
                    <p className="text-xs text-subtle">estimated per month</p>
                  </div>
                  <p className="tabular text-right text-xs text-subtle">
                    {formatNumber(appliance.dailyKwh, 2)} kWh
                    <br />
                    per day
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <SectionCard
        title="Log usage"
        description="Record the hours an appliance actually ran. Usage logs power your trend chart and calibrate your estimates."
      >
        {appliances.length === 0 ? (
          <p className="text-sm text-subtle">Add an appliance above to start logging usage.</p>
        ) : (
          <form onSubmit={handleLogUsage} className="flex flex-col gap-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-end">
              <FormField label="Appliance" htmlFor="log-appliance" className="lg:col-span-2">
                <SelectField
                  id="log-appliance"
                  value={logApplianceId}
                  onChange={handleLogApplianceChange}
                  options={appliances.map((item) => ({
                    value: item.id,
                    label: `${item.name} (${formatWatts(item.watts)})`,
                  }))}
                  placeholder="Choose appliance"
                />
              </FormField>
              <FormField label="Date" htmlFor="log-date">
                <Input
                  id="log-date"
                  type="date"
                  value={logDate}
                  max={today}
                  onChange={(event) => setLogDate(event.target.value)}
                  className={inputBaseClass}
                  required
                />
              </FormField>
              <FormField label="Hours that day" htmlFor="log-hours">
                <Input
                  id="log-hours"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={24}
                  step="0.5"
                  value={logHours}
                  onChange={(event) => setLogHours(event.target.value)}
                  placeholder="4"
                  className={inputBaseClass}
                  required
                />
              </FormField>
              <FormField label="Units running" htmlFor="log-quantity">
                <Input
                  id="log-quantity"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={100}
                  step={1}
                  value={logQuantity}
                  onChange={(event) => setLogQuantity(event.target.value)}
                  className={inputBaseClass}
                  required
                />
              </FormField>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-subtle">
                {selectedLogAppliance && logHours && Number(logHours) >= 0
                  ? `This log is about ${formatNumber(
                      usageEntryKwh(
                        selectedLogAppliance.watts,
                        Number(logHours) || 0,
                        Number(logQuantity) || 1,
                      ),
                      2,
                    )} kWh. Logging the same appliance and date again updates that day.`
                  : 'Logging the same appliance and date again updates that day.'}
              </p>
              <Button type="submit" className="h-10 shrink-0 rounded-xl px-4" disabled={logging}>
                {logging ? 'Saving…' : 'Save log'}
              </Button>
            </div>

            <FormError message={logError} />
          </form>
        )}
      </SectionCard>

      <SectionCard
        title="Recent usage logs"
        description="The latest entries saved by anyone in this household."
      >
        {entries.length === 0 ? (
          <p className="text-sm text-subtle">
            No usage logged yet. Even one log a day turns the trend chart into real data.
          </p>
        ) : (
          <>
            <ul className="flex flex-col gap-3 md:hidden">
              {entries.slice(0, 12).map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-2xl bg-surface/70 p-4 ring-1 ring-foreground/5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">{entry.applianceName}</p>
                      <p className="mt-0.5 text-xs text-subtle">{formatDate(entry.entryDate)}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete usage log for ${entry.applianceName} on ${formatDate(entry.entryDate)}`}
                      onClick={() => setDeletingEntry(entry)}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                  <dl className="mt-3 grid grid-cols-3 gap-3 border-t border-border/70 pt-3 text-sm">
                    <div>
                      <dt className="text-xs text-subtle">Hours</dt>
                      <dd className="tabular mt-0.5 text-foreground">
                        {formatNumber(entry.hours, 1)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-subtle">Units</dt>
                      <dd className="tabular mt-0.5 text-foreground">{entry.quantity}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-subtle">Energy</dt>
                      <dd className="tabular mt-0.5 font-medium text-foreground">
                        {formatNumber(entry.kwh, 2)} kWh
                      </dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>

            <div className="hidden overflow-x-auto md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Appliance</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Hours</TableHead>
                  <TableHead className="text-right">Units</TableHead>
                  <TableHead className="text-right">Energy</TableHead>
                  <TableHead className="w-10">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.slice(0, 12).map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-medium text-foreground">
                      {entry.applianceName}
                    </TableCell>
                    <TableCell className="text-subtle">{formatDate(entry.entryDate)}</TableCell>
                    <TableCell className="tabular text-right">
                      {formatNumber(entry.hours, 1)}
                    </TableCell>
                    <TableCell className="tabular text-right">{entry.quantity}</TableCell>
                    <TableCell className="tabular text-right font-medium">
                      {formatNumber(entry.kwh, 2)} kWh
                    </TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete usage log for ${entry.applianceName} on ${formatDate(entry.entryDate)}`}
                        onClick={() => setDeletingEntry(entry)}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            </div>
          </>
        )}
      </SectionCard>

      <ApplianceFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        categories={categories}
        appliance={editing}
        onSubmit={handleSubmitAppliance}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
        title={deleting ? `Delete ${deleting.name}?` : 'Delete appliance?'}
        description="Its usage logs will be removed too, and your estimates will no longer include it. This cannot be undone."
        confirmLabel="Delete appliance"
        destructive
        onConfirm={handleDeleteAppliance}
      />

      <ConfirmDialog
        open={deletingEntry !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingEntry(null)
        }}
        title="Remove this usage log?"
        description={
          deletingEntry
            ? `${deletingEntry.applianceName} on ${formatDate(deletingEntry.entryDate)} will be removed from your trend chart.`
            : ''
        }
        confirmLabel="Remove log"
        destructive
        onConfirm={handleDeleteEntry}
      />
    </div>
  )
}
