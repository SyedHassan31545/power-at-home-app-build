'use client'

import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { ChevronDown, Sun, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { AnimatedNumber } from '@/components/motion/animated-number'
import { apiRequest } from '@/lib/api'
import {
  calculateSolar,
  SOLAR_DEFAULTS,
  suggestSystemKw,
  type SolarResult,
} from '@/lib/calc/solar'
import { formatDate } from '@/lib/dates'
import { formatNumber, formatPkr } from '@/lib/format'
import type { SolarEstimate, UnitPreference } from '@/lib/types'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { FormField, inputBaseClass } from '@/components/shared/form-field'
import {
  EmptyState,
  PageHeader,
  SectionCard,
  StatCard,
} from '@/components/shared/ui-bits'

export interface SolarInitial {
  unitPreference: UnitPreference
  estimates: SolarEstimate[]
  defaults: {
    monthlyUnits: number
    monthlyBill: number
    systemKw: number
    hasBillEstimate: boolean
    hasAppliances: boolean
  }
  suggestedKw: number
}

type Row = Record<string, unknown>

function mapSolarRow(row: Row): SolarEstimate {
  const assumptions = (row.assumptions ?? {}) as Record<string, number | string>
  return {
    id: String(row.id),
    household_id: String(row.household_id),
    monthly_units: Number(row.monthly_units),
    monthly_bill: Number(row.monthly_bill),
    system_kw: Number(row.system_kw),
    installation_cost: Number(row.installation_cost),
    generation_per_kw: Number(row.generation_per_kw),
    self_consumption_pct: Number(row.self_consumption_pct),
    monthly_generation: Number(row.monthly_generation),
    monthly_savings: Number(row.monthly_savings),
    annual_savings: Number(row.annual_savings),
    payback_years:
      row.payback_years === null || row.payback_years === undefined
        ? null
        : Number(row.payback_years),
    lifetime_net_savings: Number(row.lifetime_net_savings),
    assumptions,
    created_by: String(row.created_by ?? ''),
    created_at: String(row.created_at),
  }
}

function toNumber(value: string): number {
  if (value.trim() === '') return Number.NaN
  return Number(value)
}

export function SolarView({ initial }: { initial: SolarInitial }) {
  const router = useRouter()
  const { defaults, unitPreference } = initial
  const unitsLabel = unitPreference === 'units' ? 'units' : 'kWh'

  const [estimates, setEstimates] = useState<SolarEstimate[]>(initial.estimates)
  const [monthlyUnits, setMonthlyUnits] = useState(String(defaults.monthlyUnits || 400))
  const [monthlyBill, setMonthlyBill] = useState(String(defaults.monthlyBill || 14000))
  const [systemKw, setSystemKw] = useState(String(defaults.systemKw || 4))
  const [installationCost, setInstallationCost] = useState('')
  const [generationPerKw, setGenerationPerKw] = useState(String(SOLAR_DEFAULTS.generationPerKw))
  const [selfConsumption, setSelfConsumption] = useState(String(SOLAR_DEFAULTS.selfConsumptionPct))
  const [lifetimeYears, setLifetimeYears] = useState(String(SOLAR_DEFAULTS.lifetimeYears))
  const [degradation, setDegradation] = useState(String(SOLAR_DEFAULTS.degradationPct))
  const [inflation, setInflation] = useState(String(SOLAR_DEFAULTS.tariffInflationPct))

  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<SolarEstimate | null>(null)

  const suggestedKw = useMemo(
    () => suggestSystemKw(toNumber(monthlyUnits) || 0, toNumber(generationPerKw) || SOLAR_DEFAULTS.generationPerKw),
    [monthlyUnits, generationPerKw],
  )

  const result: SolarResult = useMemo(
    () =>
      calculateSolar({
        monthlyUnits: toNumber(monthlyUnits),
        monthlyBill: toNumber(monthlyBill),
        systemKw: toNumber(systemKw),
        installationCost: toNumber(installationCost),
        generationPerKw: toNumber(generationPerKw),
        selfConsumptionPct: toNumber(selfConsumption),
        lifetimeYears: toNumber(lifetimeYears),
        degradationPct: toNumber(degradation),
        tariffInflationPct: toNumber(inflation),
      }),
    [
      monthlyUnits,
      monthlyBill,
      systemKw,
      installationCost,
      generationPerKw,
      selfConsumption,
      lifetimeYears,
      degradation,
      inflation,
    ],
  )

  const previewErrors = result.errors.length
    ? result.errors
    : Number.isNaN(toNumber(installationCost))
      ? ['Enter what the installer quoted for the whole system.']
      : []

  const handleSave = async () => {
    if (!result.valid || Number.isNaN(toNumber(installationCost))) return
    setSaving(true)
    try {
      await apiRequest('/solar-estimates', {
        method: 'POST',
        body: {
          monthly_units: toNumber(monthlyUnits),
          monthly_bill: toNumber(monthlyBill) || 0,
          system_kw: toNumber(systemKw),
          installation_cost: toNumber(installationCost),
          generation_per_kw: toNumber(generationPerKw),
          self_consumption_pct: toNumber(selfConsumption),
          lifetime_years: toNumber(lifetimeYears),
          degradation_pct: toNumber(degradation),
          tariff_inflation_pct: toNumber(inflation),
        },
      })
      toast.success('Solar estimate saved')
      const rows = await apiRequest<Row[]>('/solar-estimates')
      setEstimates(rows.map(mapSolarRow))
      router.refresh()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Could not save this estimate.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleting) return
    try {
      await apiRequest(`/solar-estimates/${deleting.id}`, { method: 'DELETE' })
      setEstimates((current) => current.filter((item) => item.id !== deleting.id))
      toast.success('Solar estimate deleted')
      router.refresh()
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : 'Could not delete this estimate.')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Solar estimator"
        description="A conservative rooftop solar check: your bill offset from self-consumed units, your payback year, and every assumption on screen."
      />

      <div className="grid gap-5 lg:grid-cols-[1.05fr_1fr]">
        <div className="flex flex-col gap-5">
          <SectionCard
            title="Your electricity"
            description="Use a recent bill for the most honest result."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label={`Monthly ${unitsLabel}`} htmlFor="solar-units">
                <Input
                  id="solar-units"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={monthlyUnits}
                  onChange={(event) => setMonthlyUnits(event.target.value)}
                  className={inputBaseClass}
                />
              </FormField>
              <FormField label="Average monthly bill (Rs)" htmlFor="solar-bill">
                <Input
                  id="solar-bill"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={monthlyBill}
                  onChange={(event) => setMonthlyBill(event.target.value)}
                  className={inputBaseClass}
                />
              </FormField>
            </div>
            <p className="text-xs leading-relaxed text-subtle">
              {defaults.hasBillEstimate
                ? 'Prefilled from your latest saved bill estimate. Edit it freely for what-if runs.'
                : defaults.hasAppliances
                  ? 'Units are prefilled from your appliance estimate. Enter a real bill amount so savings are priced at your actual rate.'
                  : 'Enter the units and amount from a recent bill — no bill yet? Add appliances first to estimate your units.'}
            </p>
          </SectionCard>

          <SectionCard
            title="The system you were quoted"
            description="Panels, inverter, mounting and installation — put the full quoted price here."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="System size (kW)"
                htmlFor="solar-kw"
                action={
                  suggestedKw > 0 ? (
                    <button
                      type="button"
                      onClick={() => setSystemKw(String(Number(suggestedKw.toFixed(1))))}
                      className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      Use {Number(suggestedKw.toFixed(1))} kW
                    </button>
                  ) : undefined
                }
                hint={
                  suggestedKw > 0
                    ? `Matches your monthly units at ${formatNumber(toNumber(generationPerKw), 0)} units per kW.`
                    : undefined
                }
              >
                <Input
                  id="solar-kw"
                  type="number"
                  inputMode="decimal"
                  min={0.1}
                  max={500}
                  step="0.1"
                  value={systemKw}
                  onChange={(event) => setSystemKw(event.target.value)}
                  className={inputBaseClass}
                />
              </FormField>
              <FormField
                label="Installation cost (Rs)"
                htmlFor="solar-cost"
                hint={
                  result.valid && toNumber(installationCost) > 0
                    ? `${formatPkr(toNumber(installationCost) / toNumber(systemKw))} per kW installed.`
                    : 'Total price for the complete system.'
                }
              >
                <Input
                  id="solar-cost"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="any"
                  value={installationCost}
                  onChange={(event) => setInstallationCost(event.target.value)}
                  placeholder="900000"
                  className={inputBaseClass}
                />
              </FormField>
            </div>
          </SectionCard>

          <details className="group rounded-2xl bg-card p-5 ring-1 ring-foreground/10 open:ring-foreground/20">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
              <span>
                <span className="block font-display text-base font-semibold text-foreground">
                  Assumptions
                </span>
                <span className="mt-0.5 block text-sm leading-relaxed text-subtle">
                  {formatNumber(toNumber(generationPerKw), 0)} units per kW ·{' '}
                  {formatNumber(toNumber(selfConsumption), 0)}% self-consumed ·{' '}
                  {formatNumber(toNumber(lifetimeYears), 0)} year life
                </span>
              </span>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface text-foreground transition-transform group-open:rotate-180">
                <ChevronDown className="size-4" aria-hidden="true" />
              </span>
            </summary>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <FormField label="Units per kW / month" htmlFor="solar-gen">
                <Input
                  id="solar-gen"
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={1000}
                  step="any"
                  value={generationPerKw}
                  onChange={(event) => setGenerationPerKw(event.target.value)}
                  className={inputBaseClass}
                />
              </FormField>
              <FormField label="Self-consumed share (%)" htmlFor="solar-self">
                <Input
                  id="solar-self"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step="any"
                  value={selfConsumption}
                  onChange={(event) => setSelfConsumption(event.target.value)}
                  className={inputBaseClass}
                />
              </FormField>
              <FormField label="System life (years)" htmlFor="solar-life">
                <Input
                  id="solar-life"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={40}
                  step={1}
                  value={lifetimeYears}
                  onChange={(event) => setLifetimeYears(event.target.value)}
                  className={inputBaseClass}
                />
              </FormField>
              <FormField label="Panel degradation (% / yr)" htmlFor="solar-deg">
                <Input
                  id="solar-deg"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={5}
                  step="any"
                  value={degradation}
                  onChange={(event) => setDegradation(event.target.value)}
                  className={inputBaseClass}
                />
              </FormField>
              <FormField label="Tariff inflation (% / yr)" htmlFor="solar-inf">
                <Input
                  id="solar-inf"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={25}
                  step="any"
                  value={inflation}
                  onChange={(event) => setInflation(event.target.value)}
                  className={inputBaseClass}
                />
              </FormField>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-subtle">
              Exported units earn nothing here — only what your home consumes on site offsets
              the bill (no net metering assumed). Savings use your average bill rate:
              monthly bill ÷ monthly units.
            </p>
          </details>
        </div>

        <div className="lg:sticky lg:top-6 lg:self-start">
          <div className="grain relative flex flex-col gap-4 overflow-hidden rounded-2xl bg-gradient-to-br from-forest to-forest-deep p-5 text-ivory shadow-[0_30px_60px_-36px_rgba(13,42,37,0.7)] sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold tracking-[0.16em] text-ivory/55 uppercase">
                Solar estimate
              </p>
              <Sun className="size-4 text-lime" aria-hidden="true" />
            </div>

            {previewErrors.length > 0 ? (
              <div className="rounded-xl bg-ivory/10 p-4 text-sm leading-relaxed text-ivory">
                <p className="font-medium text-lime">Almost there</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-ivory/80">
                  {previewErrors.slice(0, 3).map((message) => (
                    <li key={message}>{message}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                  <div className="col-span-2">
                    <p className="text-xs tracking-wide text-ivory/55 uppercase">Payback period</p>
                    <p className="tabular mt-1 font-display text-4xl leading-none font-semibold text-lime">
                      {result.paybackYears !== null ? (
                        <AnimatedNumber
                          value={result.paybackYears}
                          decimals={1}
                          suffix=" yrs"
                          duration={1100}
                        />
                      ) : (
                        'No payback'
                      )}
                    </p>
                    <p className="mt-1.5 text-xs text-ivory/60">
                      {result.paybackYears !== null
                        ? 'Before any tariff increases — inflation only makes it faster.'
                        : 'A zero bill leaves nothing to offset.'}
                    </p>
                    {result.paybackYears !== null && result.assumptions.lifetimeYears > 0 ? (
                      <div className="mt-4">
                        <div className="flex items-baseline justify-between gap-3 text-[11px] text-ivory/55">
                          <span>Payback timeline</span>
                          <span className="tabular text-ivory/75">
                            {formatNumber(result.paybackYears, 1)} of{' '}
                            {formatNumber(result.assumptions.lifetimeYears, 0)} yrs
                          </span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-ivory/10">
                          <div
                            className="bar-grow h-full rounded-full bg-gradient-to-r from-lime to-[#7fe3c9]"
                            style={{
                              width: `${Math.min(
                                100,
                                (result.paybackYears / result.assumptions.lifetimeYears) * 100,
                              )}%`,
                            }}
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-ivory/45">
                          The filled span is how long it takes to recover the installation cost.
                        </p>
                      </div>
                    ) : null}
                  </div>
                  <div>
                    <p className="text-xs tracking-wide text-ivory/55 uppercase">Monthly offset</p>
                    <p className="tabular mt-1 font-display text-2xl font-semibold">
                      <AnimatedNumber value={result.monthlySavings} prefix="Rs " duration={1000} />
                    </p>
                  </div>
                  <div>
                    <p className="text-xs tracking-wide text-ivory/55 uppercase">Annual offset</p>
                    <p className="tabular mt-1 font-display text-2xl font-semibold">
                      <AnimatedNumber value={result.annualSavings} prefix="Rs " duration={1000} />
                    </p>
                  </div>
                </div>

                <dl className="mt-1 grid gap-2 border-t border-ivory/15 pt-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-ivory/65">Monthly generation</dt>
                    <dd className="tabular">{formatNumber(result.monthlyGeneration, 0)} kWh</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ivory/65">Self-consumed units</dt>
                    <dd className="tabular">{formatNumber(result.selfConsumedUnits, 0)} kWh</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ivory/65">
                      Exported, not credited{' '}
                      <span className="text-xs text-ivory/45">
                        ({formatNumber(result.assumptions.selfConsumptionPct, 0)}% self-consumed)
                      </span>
                    </dt>
                    <dd className="tabular text-ivory/75">{formatNumber(result.unusedUnits, 0)} kWh</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ivory/65">Your average bill rate</dt>
                    <dd className="tabular">Rs {formatNumber(result.effectiveBillRate, 2)}/unit</dd>
                  </div>
                </dl>

                <div className="grid grid-cols-2 gap-4 rounded-xl bg-ivory/[0.07] p-4">
                  <div>
                    <p className="text-xs text-ivory/55">
                      Gross offset over {result.assumptions.lifetimeYears} yrs
                    </p>
                    <p className="tabular mt-1 font-medium">
                      {formatPkr(result.lifetimeGrossSavings)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-ivory/55">Net of installation</p>
                    <p className="tabular mt-1 font-medium text-lime">
                      {formatPkr(result.lifetimeNetSavings)}
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || Number.isNaN(toNumber(installationCost))}
                  className="h-11 w-full rounded-xl bg-lime text-sm font-semibold text-forest hover:bg-lime/85 disabled:bg-ivory/20 disabled:text-ivory/50"
                >
                  {saving
                    ? 'Saving estimate…'
                    : Number.isNaN(toNumber(installationCost))
                      ? 'Enter installation cost to save'
                      : 'Save this estimate'}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="stagger-children grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard
          label="Saved estimates"
          value={formatNumber(estimates.length)}
          ticker={{ value: estimates.length }}
          icon={Sun}
          tone="mint"
        />
        <StatCard
          label="Suggested size"
          value={suggestedKw > 0 ? formatNumber(suggestedKw, 1) : '—'}
          ticker={suggestedKw > 0 ? { value: suggestedKw, decimals: 1 } : undefined}
          unit={suggestedKw > 0 ? 'kW' : undefined}
          hint="Covers your entered monthly units"
          tone="sky"
        />
        <StatCard
          label="Last saved payback"
          value={
            estimates[0]
              ? estimates[0].payback_years !== null
                ? `${formatNumber(estimates[0].payback_years, 1)} yrs`
                : '—'
              : '—'
          }
          ticker={
            estimates[0] && estimates[0].payback_years !== null
              ? { value: estimates[0].payback_years, decimals: 1, suffix: ' yrs' }
              : undefined
          }
          hint={
            estimates[0]
              ? `${formatNumber(estimates[0].system_kw, 1)} kW · ${formatDate(estimates[0].created_at)}`
              : 'Nothing saved yet'
          }
          tone="lime"
        />
      </div>

      <SectionCard
        title="Saved solar estimates"
        description="Snapshots you saved to compare systems or revisit later."
      >
        {estimates.length === 0 ? (
          <EmptyState
            icon={Sun}
            title="No saved estimates"
            description="Run a calculation above and save it when the numbers feel right — it will show on your dashboard too."
          />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {estimates.map((estimate) => (
              <li
                key={estimate.id}
                className="flex flex-col gap-3 rounded-2xl bg-surface/70 p-4 ring-1 ring-foreground/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg font-semibold text-foreground">
                      {formatNumber(estimate.system_kw, 1)} kW system
                    </p>
                    <p className="text-xs text-subtle">
                      Saved {formatDate(estimate.created_at)} · {formatNumber(estimate.monthly_units, 0)}{' '}
                      {unitsLabel}/month · {formatPkr(estimate.installation_cost)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete solar estimate for ${formatNumber(estimate.system_kw, 1)} kW`}
                    onClick={() => setDeleting(estimate)}
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <div>
                    <dt className="text-xs text-subtle">Payback</dt>
                    <dd className="tabular font-medium text-foreground">
                      {estimate.payback_years !== null
                        ? `${formatNumber(estimate.payback_years, 1)} yrs`
                        : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-subtle">Monthly offset</dt>
                    <dd className="tabular font-medium text-foreground">
                      {formatPkr(estimate.monthly_savings)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-subtle">Generation</dt>
                    <dd className="tabular font-medium text-foreground">
                      {formatNumber(estimate.monthly_generation, 0)} kWh
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-subtle">Net over system life</dt>
                    <dd className="tabular font-medium text-foreground">
                      {formatPkr(estimate.lifetime_net_savings)}
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
        title="Delete this solar estimate?"
        description="It will be removed from your saved estimates and dashboard snapshot."
        confirmLabel="Delete estimate"
        destructive
        onConfirm={handleDelete}
      />
    </div>
  )
}
