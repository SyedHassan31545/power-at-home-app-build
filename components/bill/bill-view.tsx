'use client'

import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Plus, ReceiptText, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { apiRequest } from '@/lib/api'
import { calculateBill, validateVersionPeriod } from '@/lib/calc/bill'
import { formatDate, monthBounds } from '@/lib/dates'
import { formatKwh, formatNumber, formatPkr } from '@/lib/format'
import type {
  BillEstimateWithLines,
  TariffPlan,
  TariffVersion,
  UnitPreference,
} from '@/lib/types'
import { AnimatedNumber } from '@/components/motion/animated-number'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { FormField, inputBaseClass } from '@/components/shared/form-field'
import { SelectField } from '@/components/shared/select-field'
import {
  EmptyState,
  PageHeader,
  SectionCard,
  StatCard,
} from '@/components/shared/ui-bits'
import {
  TariffFormDialog,
  type TariffSubmitPayload,
} from './tariff-form-dialog'

export interface BillInitial {
  unitPreference: UnitPreference
  plans: TariffPlan[]
  estimates: BillEstimateWithLines[]
  suggestedUnits: number[]
  defaultPeriod: { start: string; end: string }
  today: string
  applianceMonthlyKwh: number
}

type Row = Record<string, unknown>

function mapEstimateRow(row: Row): BillEstimateWithLines {
  const lines = Array.isArray(row.lines) ? (row.lines as Row[]) : []
  return {
    id: String(row.id),
    household_id: String(row.household_id),
    tariff_version_id: (row.tariff_version_id as string | null) ?? null,
    tariff_label: (row.tariff_label as string | null) ?? null,
    tariff_effective_from: (row.tariff_effective_from as string | null) ?? null,
    tariff_effective_to: (row.tariff_effective_to as string | null) ?? null,
    billing_period_start: String(row.billing_period_start),
    billing_period_end: String(row.billing_period_end),
    units: Number(row.units),
    energy_charges: Number(row.energy_charges),
    fixed_charges: Number(row.fixed_charges),
    per_unit_charges: Number(row.per_unit_charges),
    percent_charges: Number(row.percent_charges),
    total_amount: Number(row.total_amount),
    currency: String(row.currency ?? 'PKR'),
    notes: (row.notes as string | null) ?? null,
    created_by: String(row.created_by ?? ''),
    created_at: String(row.created_at),
    lines: lines
      .map((line) => ({
        id: String(line.id),
        estimate_id: String(line.estimate_id),
        label: String(line.label),
        kind: line.kind as BillEstimateWithLines['lines'][number]['kind'],
        quantity: Number(line.quantity),
        rate: Number(line.rate),
        amount: Number(line.amount),
        position: Number(line.position),
      }))
      .sort((a, b) => a.position - b.position),
  }
}

function isVersionInForce(version: TariffVersion, today: string): boolean {
  return (
    version.effective_from <= today &&
    (version.effective_to === null || version.effective_to >= today)
  )
}

function slabRange(slab: { from_unit: number; to_unit: number | null }): string {
  return slab.to_unit === null
    ? `${formatNumber(slab.from_unit)} units and above`
    : `${formatNumber(slab.from_unit)} – ${formatNumber(slab.to_unit)} units`
}

function chargeSummary(component: { name: string; kind: string; amount: number }): string {
  if (component.kind === 'fixed') return `${component.name}: ${formatPkr(component.amount, 2)} per bill`
  if (component.kind === 'per_unit') return `${component.name}: ${formatPkr(component.amount, 2)} per unit`
  return `${component.name}: ${formatNumber(component.amount, 2)}% of energy charges`
}

function pickInitialVersion(plans: TariffPlan[], today: string): string {
  const all = plans.flatMap((plan) => plan.versions.map((version) => ({ plan, version })))
  if (all.length === 0) return ''
  const sorted = [...all].sort((a, b) =>
    b.version.effective_from.localeCompare(a.version.effective_from),
  )
  const inForce = sorted.find(({ version }) => isVersionInForce(version, today))
  return (inForce ?? sorted[0]).version.id
}

function findVersion(plans: TariffPlan[], versionId: string): TariffVersion | null {
  for (const plan of plans) {
    const version = plan.versions.find((item) => item.id === versionId)
    if (version) return version
  }
  return null
}

/**
 * Picks a billing period the selected tariff version can actually price:
 * the previous month when covered, otherwise the current month to date,
 * otherwise the version's own validity window up to today.
 */
function suggestPeriod(
  version: TariffVersion | null,
  today: string,
  fallback: { start: string; end: string },
): { start: string; end: string } {
  if (!version) return fallback
  const covers = (start: string, end: string) =>
    start >= version.effective_from &&
    (version.effective_to === null || end <= version.effective_to)
  if (covers(fallback.start, fallback.end)) return fallback

  const current = monthBounds(today)
  if (covers(current.start, today)) return { start: current.start, end: today }

  const start = version.effective_from
  const end =
    version.effective_to !== null && version.effective_to < today
      ? version.effective_to
      : today
  if (start <= end) return { start, end }
  return fallback
}

type Preview =
  | { kind: 'empty'; message: string }
  | { kind: 'error'; message: string }
  | {
      kind: 'ready'
      result: ReturnType<typeof calculateBill>
      version: TariffVersion
      planName: string
    }

export function BillView({ initial }: { initial: BillInitial }) {
  const router = useRouter()
  const { today, defaultPeriod, unitPreference, suggestedUnits } = initial

  const [plans, setPlans] = useState<TariffPlan[]>(initial.plans)
  const [estimates, setEstimates] = useState<BillEstimateWithLines[]>(initial.estimates)
  const [versionId, setVersionId] = useState(() => pickInitialVersion(initial.plans, today))
  const [units, setUnits] = useState(suggestedUnits[0] ? String(suggestedUnits[0]) : '')
  const [periodStart, setPeriodStart] = useState(
    () =>
      suggestPeriod(
        findVersion(initial.plans, pickInitialVersion(initial.plans, today)),
        today,
        defaultPeriod,
      ).start,
  )
  const [periodEnd, setPeriodEnd] = useState(
    () =>
      suggestPeriod(
        findVersion(initial.plans, pickInitialVersion(initial.plans, today)),
        today,
        defaultPeriod,
      ).end,
  )
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [deletingEstimate, setDeletingEstimate] = useState<BillEstimateWithLines | null>(null)
  const [dialog, setDialog] = useState<{
    open: boolean
    mode: 'plan' | 'version'
    plan: TariffPlan | null
  }>({ open: false, mode: 'plan', plan: null })

  const versionOptions = useMemo(
    () =>
      plans.flatMap((plan) =>
        plan.versions.map((version) => ({
          value: version.id,
          label: `${plan.name} · ${version.label}${
            isVersionInForce(version, today) ? ' (current)' : ''
          }`,
        })),
      ),
    [plans, today],
  )

  const selection = useMemo(() => {
    const match = plans
      .map((plan) => ({ plan, version: plan.versions.find((item) => item.id === versionId) }))
      .find((entry) => entry.version !== undefined)
    return match?.version ? { plan: match.plan, version: match.version } : null
  }, [plans, versionId])

  const applyVersion = (nextId: string, sourcePlans: TariffPlan[]) => {
    setVersionId(nextId)
    const nextVersion = findVersion(sourcePlans, nextId)
    if (!nextVersion) return
    const period = suggestPeriod(nextVersion, today, defaultPeriod)
    setPeriodStart(period.start)
    setPeriodEnd(period.end)
  }

  const preview: Preview = useMemo(() => {
    if (!selection) {
      return { kind: 'empty', message: 'Add a tariff plan with your slabs to estimate a bill.' }
    }
    const unitsNumber = units.trim() === '' ? null : Number(units)
    if (unitsNumber === null || !Number.isFinite(unitsNumber) || unitsNumber < 0) {
      return { kind: 'empty', message: 'Enter the units consumed to see the slip.' }
    }
    if (!periodStart || !periodEnd) {
      return { kind: 'empty', message: 'Choose the billing period to check it against your tariff.' }
    }
    if (periodEnd < periodStart) {
      return { kind: 'error', message: 'The billing period end must be on or after the start date.' }
    }
    if (Math.round((Date.parse(periodEnd) - Date.parse(periodStart)) / 86_400_000) > 31) {
      return { kind: 'error', message: 'Keep the billing period to 31 days or less.' }
    }
    const periodIssue = validateVersionPeriod(selection.version, periodStart, periodEnd)
    if (periodIssue) return { kind: 'error', message: periodIssue }

    const result = calculateBill(
      unitsNumber,
      selection.version.slabs.map((slab) => ({
        fromUnit: slab.from_unit,
        toUnit: slab.to_unit,
        rate: slab.rate,
      })),
      selection.version.components.map((component) => ({
        name: component.name,
        kind: component.kind,
        amount: component.amount,
      })),
    )
    if (!result.valid) {
      return { kind: 'error', message: result.errors[0] ?? 'This bill could not be calculated.' }
    }
    return {
      kind: 'ready',
      result,
      version: selection.version,
      planName: selection.plan.name,
    }
  }, [selection, units, periodStart, periodEnd])

  const handleTariffSubmit = async (payload: TariffSubmitPayload) => {
    if (dialog.mode === 'plan') {
      await apiRequest('/tariff-plans', {
        method: 'POST',
        body: {
          name: payload.planName,
          utility_name: payload.utilityName ?? null,
          version: payload.version,
        },
      })
      toast.success('Tariff plan added')
    } else if (dialog.plan) {
      await apiRequest(`/tariff-plans/${dialog.plan.id}/versions`, {
        method: 'POST',
        body: payload.version,
      })
      toast.success('New tariff version added')
    }

    const fresh = await apiRequest<TariffPlan[]>('/tariff-plans')
    setPlans(fresh)

    const targetPlan =
      dialog.mode === 'plan'
        ? fresh.find((plan) => plan.name === payload.planName)
        : fresh.find((plan) => plan.id === dialog.plan?.id)
    const newest =
      targetPlan?.versions.find((version) => version.label === payload.version.label) ??
      targetPlan?.versions[0] ??
      fresh.flatMap((plan) => plan.versions)[0]
    if (newest && (isVersionInForce(newest, today) || !versionId)) {
      applyVersion(newest.id, fresh)
    }
    router.refresh()
  }

  const handleSave = async () => {
    if (preview.kind !== 'ready') return
    setSaving(true)
    try {
      await apiRequest('/bill-estimates', {
        method: 'POST',
        body: {
          tariff_version_id: preview.version.id,
          units: preview.result.units,
          billing_period_start: periodStart,
          billing_period_end: periodEnd,
          notes: notes.trim() || null,
        },
      })
      toast.success('Bill estimate saved')
      setNotes('')
      const rows = await apiRequest<Row[]>('/bill-estimates')
      setEstimates(rows.map(mapEstimateRow))
      router.refresh()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Could not save this estimate.')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteEstimate = async () => {
    if (!deletingEstimate) return
    try {
      await apiRequest(`/bill-estimates/${deletingEstimate.id}`, { method: 'DELETE' })
      setEstimates((current) => current.filter((item) => item.id !== deletingEstimate.id))
      toast.success('Estimate deleted')
      router.refresh()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Could not delete this estimate.')
    }
  }

  const latestEstimate = estimates[0] ?? null
  const averageSavedRate =
    estimates.length > 0
      ? estimates.reduce((sum, estimate) => sum + (estimate.units > 0 ? estimate.total_amount / estimate.units : 0), 0) /
        estimates.length
      : null

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Bill calculator"
        description="Enter your tariff slabs once. Estimate any month's bill line by line and save it as a record."
        actions={
          <Button
            type="button"
            size="lg"
            onClick={() => setDialog({ open: true, mode: 'plan', plan: null })}
            className="h-10 rounded-xl px-4 font-semibold"
          >
            <Plus className="size-4" aria-hidden="true" />
            New tariff plan
          </Button>
        }
      />

      <div className="stagger-children grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Tariff plans"
          value={formatNumber(plans.length)}
          ticker={{ value: plans.length }}
          icon={ReceiptText}
          tone="mint"
          hint={`${plans.reduce((sum, plan) => sum + plan.versions.length, 0)} version${plans.reduce((sum, plan) => sum + plan.versions.length, 0) === 1 ? '' : 's'} saved`}
        />
        <StatCard
          label="Saved estimates"
          value={formatNumber(estimates.length)}
          ticker={{ value: estimates.length }}
          tone="sky"
        />
        <StatCard
          label="Latest estimate"
          value={latestEstimate ? formatPkr(latestEstimate.total_amount) : '—'}
          ticker={
            latestEstimate
              ? { value: latestEstimate.total_amount, prefix: 'Rs ' }
              : undefined
          }
          hint={
            latestEstimate
              ? `${formatNumber(latestEstimate.units)} units · ${formatDate(latestEstimate.created_at)}`
              : 'Nothing saved yet'
          }
          tone="lime"
        />
        <StatCard
          label="Average saved rate"
          value={averageSavedRate !== null ? `Rs ${averageSavedRate.toFixed(2)}` : '—'}
          ticker={
            averageSavedRate !== null
              ? { value: averageSavedRate, decimals: 2, prefix: 'Rs ' }
              : undefined
          }
          hint="Per unit across saved estimates"
        />
      </div>

      <SectionCard
        title="Tariff plans"
        description="Each plan keeps a dated history of versions, so old estimates keep their original rates."
      >
        {plans.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="Add your first tariff plan"
            description="Copy the slabs from your latest bill — for example 0–100 units, 101–200 units — plus any fixed charges. You can edit the numbers any time by adding a new version."
            action={
              <Button
                type="button"
                onClick={() => setDialog({ open: true, mode: 'plan', plan: null })}
                className="h-9 rounded-xl px-4"
              >
                <Plus className="size-4" aria-hidden="true" />
                Add tariff plan
              </Button>
            }
          />
        ) : (
          <div className="flex flex-col gap-4">
            {plans.map((plan) => (
              <article
                key={plan.id}
                className="rounded-2xl bg-surface/70 p-4 ring-1 ring-foreground/5"
              >
                <header className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-base font-semibold text-foreground">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-subtle">
                      {plan.utility_name ?? 'Utility not specified'} ·{' '}
                      {plan.versions.length} version{plan.versions.length === 1 ? '' : 's'}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setDialog({ open: true, mode: 'version', plan })}
                    className="h-8 rounded-lg bg-card"
                  >
                    <Plus className="size-3.5" aria-hidden="true" />
                    Add version
                  </Button>
                </header>

                <ul className="mt-3 flex flex-col gap-3">
                  {plan.versions.map((version) => (
                    <li
                      key={version.id}
                      className="rounded-xl bg-card p-4 ring-1 ring-foreground/10"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-foreground">{version.label}</p>
                        {isVersionInForce(version, today) ? (
                          <Badge
                            variant="outline"
                            className="border-primary/30 bg-mint text-foreground"
                          >
                            In force today
                          </Badge>
                        ) : null}
                        <span className="ml-auto text-xs text-subtle">
                          {formatDate(version.effective_from)}
                          {version.effective_to
                            ? ` – ${formatDate(version.effective_to)}`
                            : ' onwards'}
                        </span>
                      </div>

                      <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-xs text-subtle sm:grid-cols-2">
                        {version.slabs.map((slab, index) => (
                          <li
                            key={slab.id ?? index}
                            className="flex items-baseline justify-between gap-3"
                          >
                            <span>{slabRange(slab)}</span>
                            <span className="tabular font-medium text-foreground">
                              Rs {formatNumber(slab.rate, 2)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {version.components.length > 0 ? (
                        <p className="mt-2.5 border-t border-border/70 pt-2.5 text-xs text-subtle">
                          {version.components.map(chargeSummary).join(' · ')}
                        </p>
                      ) : null}
                      {version.source_note ? (
                        <p className="mt-1 text-xs text-subtle italic">{version.source_note}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </SectionCard>

      {plans.length > 0 ? (
        <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr]">
          <SectionCard
            title="Estimate a bill"
            description="Pick a tariff version, enter the units and the period on your meter reading."
          >
            <div className="flex flex-col gap-4">
              <FormField label="Tariff version" htmlFor="bill-version">
                <SelectField
                  id="bill-version"
                  value={versionId}
                  onChange={(nextId) => applyVersion(nextId, plans)}
                  options={versionOptions}
                  placeholder="Choose a tariff version"
                />
              </FormField>

              <FormField
                label="Units consumed"
                htmlFor="bill-units"
                hint={
                  unitPreference === 'units'
                    ? 'From your bill or meter reading.'
                    : 'From your bill or meter reading, in kWh.'
                }
              >
                <Input
                  id="bill-units"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={units}
                  onChange={(event) => setUnits(event.target.value)}
                  placeholder="350"
                  className={inputBaseClass}
                  required
                />
              </FormField>

              {suggestedUnits.length > 0 ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-subtle">Use:</span>
                  {suggestedUnits.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setUnits(String(value))}
                      className="tabular rounded-full bg-mint px-3 py-1 text-xs font-semibold text-foreground transition-colors hover:bg-primary/15 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    >
                      {value} units
                      {value === Math.round(initial.applianceMonthlyKwh) && value > 0
                        ? ' (your estimate)'
                        : ''}
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Billing period start" htmlFor="bill-start">
                  <Input
                    id="bill-start"
                    type="date"
                    value={periodStart}
                    max={today}
                    onChange={(event) => setPeriodStart(event.target.value)}
                    className={inputBaseClass}
                    required
                  />
                </FormField>
                <FormField label="Billing period end" htmlFor="bill-end">
                  <Input
                    id="bill-end"
                    type="date"
                    value={periodEnd}
                    min={periodStart}
                    onChange={(event) => setPeriodEnd(event.target.value)}
                    className={inputBaseClass}
                    required
                  />
                </FormField>
              </div>

              <FormField label="Note (optional)" htmlFor="bill-notes">
                <Input
                  id="bill-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="e.g. Before switching the bedroom AC"
                  maxLength={240}
                  className={inputBaseClass}
                />
              </FormField>

              {preview.kind === 'ready' ? (
                <p className="text-xs leading-relaxed text-subtle">
                  Priced with <span className="font-medium text-foreground">{preview.planName}</span> ·{' '}
                  {preview.version.label}. Saving stores a snapshot of these rates with the
                  estimate.
                </p>
              ) : null}
            </div>
          </SectionCard>

          <div className="grain relative flex flex-col gap-4 overflow-hidden rounded-2xl bg-gradient-to-br from-forest to-forest-deep p-5 text-ivory shadow-[0_30px_60px_-36px_rgba(13,42,37,0.7)] sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold tracking-[0.16em] text-ivory/55 uppercase">
                Estimated bill
              </p>
              <ReceiptText className="size-4 text-lime" aria-hidden="true" />
            </div>

            {preview.kind === 'ready' ? (
              <>
                <div>
                  <p className="tabular font-display text-4xl leading-none font-semibold text-lime">
                    <AnimatedNumber
                      value={preview.result.totalAmount}
                      decimals={2}
                      prefix="Rs "
                      duration={1000}
                    />
                  </p>
                  <p className="mt-2 text-xs text-ivory/60">
                    {formatKwh(preview.result.units, 'kWh', 2)} · average{' '}
                    {formatPkr(preview.result.averageRate, 2)} per unit
                  </p>
                  {preview.result.totalAmount > 0 ? (
                    <div
                      aria-hidden="true"
                      className="mt-3 flex h-1.5 w-full gap-1 overflow-hidden rounded-full"
                    >
                      {[
                        { value: preview.result.energyCharges, color: 'bg-lime' },
                        { value: preview.result.fixedCharges, color: 'bg-brand-mint' },
                        { value: preview.result.perUnitCharges, color: 'bg-chart-4' },
                        { value: preview.result.percentCharges, color: 'bg-teal' },
                      ]
                        .filter((part) => part.value > 0)
                        .map((part, index) => (
                          <span
                            key={index}
                            className={`bar-grow h-full rounded-full ${part.color}`}
                            style={{
                              width: `${Math.max(
                                (part.value / preview.result.totalAmount) * 100,
                                1.5,
                              )}%`,
                              animationDelay: `${150 + index * 80}ms`,
                            }}
                          />
                        ))}
                    </div>
                  ) : null}
                </div>

                <dl className="divide-y divide-ivory/10 text-sm">
                  {preview.result.lines.map((line, index) => (
                    <div key={index} className="flex items-baseline justify-between gap-4 py-2">
                      <dt className="min-w-0 text-ivory/75">
                        {line.label}
                        {line.kind === 'per_unit' ? (
                          <span className="ml-1.5 text-xs text-ivory/45">
                            {formatNumber(line.quantity, 2)} × Rs {formatNumber(line.rate, 2)}
                          </span>
                        ) : line.kind === 'percent' ? (
                          <span className="ml-1.5 text-xs text-ivory/45">
                            on {formatPkr(line.rate, 2)}
                          </span>
                        ) : null}
                      </dt>
                      <dd className="tabular shrink-0 text-ivory">
                        {formatNumber(line.amount, 2)}
                      </dd>
                    </div>
                  ))}
                </dl>

                <dl className="grid grid-cols-2 gap-x-6 gap-y-1.5 border-t border-ivory/15 pt-3 text-xs text-ivory/60">
                  <div className="flex justify-between gap-2">
                    <dt>Energy charges</dt>
                    <dd className="tabular">{formatNumber(preview.result.energyCharges, 2)}</dd>
                  </div>
                  {preview.result.fixedCharges > 0 ? (
                    <div className="flex justify-between gap-2">
                      <dt>Fixed</dt>
                      <dd className="tabular">{formatNumber(preview.result.fixedCharges, 2)}</dd>
                    </div>
                  ) : null}
                  {preview.result.perUnitCharges > 0 ? (
                    <div className="flex justify-between gap-2">
                      <dt>Per-unit charges</dt>
                      <dd className="tabular">{formatNumber(preview.result.perUnitCharges, 2)}</dd>
                    </div>
                  ) : null}
                  {preview.result.percentCharges > 0 ? (
                    <div className="flex justify-between gap-2">
                      <dt>Percentage charges</dt>
                      <dd className="tabular">{formatNumber(preview.result.percentCharges, 2)}</dd>
                    </div>
                  ) : null}
                </dl>

                <Button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="mt-auto h-11 w-full rounded-xl bg-lime text-sm font-semibold text-forest hover:bg-lime/85"
                >
                  {saving ? 'Saving estimate…' : 'Save this estimate'}
                </Button>
              </>
            ) : (
              <div className="flex flex-1 items-center">
                <p className="rounded-xl bg-ivory/10 p-4 text-sm leading-relaxed text-ivory">
                  {preview.message}
                </p>
              </div>
            )}
          </div>
        </div>
      ) : null}

      <SectionCard
        title="Saved estimates"
        description="Snapshots of bills you calculated, with the exact rates used at the time."
      >
        {estimates.length === 0 ? (
          <p className="text-sm text-subtle">
            Saved estimates appear here. They also feed your dashboard&apos;s projected bill,
            so pricing starts from your latest real bill.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {estimates.map((estimate) => (
              <li key={estimate.id} className="rounded-2xl bg-surface/70 p-4 ring-1 ring-foreground/5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="tabular font-display text-xl font-semibold text-foreground">
                      {formatPkr(estimate.total_amount, 2)}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-subtle">
                      {formatNumber(estimate.units, 2)} units ·{' '}
                      {formatDate(estimate.billing_period_start)} –{' '}
                      {formatDate(estimate.billing_period_end)}
                      {estimate.tariff_label ? ` · ${estimate.tariff_label}` : ''}
                    </p>
                    <p className="mt-0.5 text-xs text-subtle">
                      Saved {formatDate(estimate.created_at)}
                    </p>
                    {estimate.notes ? (
                      <p className="mt-1 text-xs text-subtle">Note: {estimate.notes}</p>
                    ) : null}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete estimate from ${formatDate(estimate.created_at)}`}
                    onClick={() => setDeletingEstimate(estimate)}
                    className="shrink-0 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>

                {estimate.lines.length > 0 ? (
                  <details className="group mt-3">
                    <summary className="w-fit cursor-pointer list-none rounded-lg text-xs font-semibold text-primary underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
                      View breakdown ({estimate.lines.length} lines)
                    </summary>
                    <ul className="mt-2.5 divide-y divide-border/70 text-sm">
                      {estimate.lines.map((line) => (
                        <li key={line.id} className="flex items-baseline justify-between gap-4 py-1.5">
                          <span className="text-subtle">{line.label}</span>
                          <span className="tabular text-foreground">
                            {formatNumber(line.amount, 2)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <TariffFormDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((current) => ({ ...current, open }))}
        mode={dialog.mode}
        planName={dialog.plan?.name}
        defaultEffectiveFrom={today}
        onSubmit={handleTariffSubmit}
      />

      <ConfirmDialog
        open={deletingEstimate !== null}
        onOpenChange={(open) => {
          if (!open) setDeletingEstimate(null)
        }}
        title="Delete this estimate?"
        description="The saved snapshot and its line breakdown will be removed from your history."
        confirmLabel="Delete estimate"
        destructive
        onConfirm={handleDeleteEstimate}
      />
    </div>
  )
}
