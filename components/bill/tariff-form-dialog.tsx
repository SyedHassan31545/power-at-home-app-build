'use client'

import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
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
import { FormError, FormField, inputBaseClass } from '@/components/shared/form-field'
import { SelectField } from '@/components/shared/select-field'
import type { TariffComponentKind, TariffVersionPayload } from '@/lib/types'

interface SlabRow {
  from: string
  to: string
  rate: string
}

interface ChargeRow {
  name: string
  kind: TariffComponentKind
  amount: string
}

export interface TariffSubmitPayload {
  planName?: string
  utilityName?: string | null
  version: TariffVersionPayload
}

const CHARGE_KIND_OPTIONS = [
  { value: 'fixed', label: 'Fixed (Rs per bill)' },
  { value: 'per_unit', label: 'Per unit (Rs per unit)' },
  { value: 'percent', label: 'Percent (% of energy charges)' },
]

const COMPACT_INPUT = 'h-9 rounded-lg bg-card px-2 text-sm'

export function TariffFormDialog({
  open,
  onOpenChange,
  mode,
  planName,
  defaultEffectiveFrom,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: 'plan' | 'version'
  planName?: string
  defaultEffectiveFrom: string
  onSubmit: (payload: TariffSubmitPayload) => Promise<void>
}) {
  const [name, setName] = useState('')
  const [utility, setUtility] = useState('')
  const [label, setLabel] = useState('')
  const [effectiveFrom, setEffectiveFrom] = useState(defaultEffectiveFrom)
  const [effectiveTo, setEffectiveTo] = useState('')
  const [sourceNote, setSourceNote] = useState('')
  const [slabs, setSlabs] = useState<SlabRow[]>([{ from: '0', to: '', rate: '' }])
  const [charges, setCharges] = useState<ChargeRow[]>([])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setError(null)
    setName('')
    setUtility('')
    setLabel(mode === 'plan' ? 'Current tariff' : 'New version')
    setEffectiveFrom(defaultEffectiveFrom)
    setEffectiveTo('')
    setSourceNote('')
    setSlabs([{ from: '0', to: '', rate: '' }])
    setCharges([])
  }, [open, mode, defaultEffectiveFrom])

  const updateSlab = (index: number, patch: Partial<SlabRow>) => {
    setSlabs((current) =>
      current.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)),
    )
  }

  const addSlab = () => {
    setSlabs((current) => {
      const last = current[current.length - 1]
      return [...current, { from: last?.to ?? '', to: '', rate: '' }]
    })
  }

  const removeSlab = (index: number) => {
    setSlabs((current) => current.filter((_, rowIndex) => rowIndex !== index))
  }

  const updateCharge = (index: number, patch: Partial<ChargeRow>) => {
    setCharges((current) =>
      current.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)),
    )
  }

  const parseSlabs = (): { value: TariffVersionPayload['slabs'] } | { error: string } => {
    if (slabs.length === 0) return { error: 'Add at least one rate slab.' }
    const parsed: TariffVersionPayload['slabs'] = []
    for (let index = 0; index < slabs.length; index += 1) {
      const row = slabs[index]
      const from = Number(row.from)
      const rate = Number(row.rate)
      const to = row.to.trim() === '' ? null : Number(row.to)

      if (row.from.trim() === '' || !Number.isFinite(from) || from < 0) {
        return { error: `Slab ${index + 1}: enter a start unit of 0 or more.` }
      }
      if (to !== null && (!Number.isFinite(to) || to <= from)) {
        return { error: `Slab ${index + 1}: the "to" unit must be greater than ${from}, or blank for no upper limit.` }
      }
      if (row.rate.trim() === '' || !Number.isFinite(rate) || rate < 0) {
        return { error: `Slab ${index + 1}: enter a rate per unit of 0 or more.` }
      }
      if (index === 0 && from !== 0) {
        return { error: 'The first slab must start at 0 units.' }
      }
      if (index > 0) {
        const previousTo = parsed[index - 1].to_unit
        if (previousTo === null) {
          return { error: `Slab ${index}: the previous slab has no upper limit, so it must be the last one.` }
        }
        if (from !== previousTo) {
          return { error: `Slab ${index + 1} must start where slab ${index} ends (${previousTo} units).` }
        }
      }
      parsed.push({ from_unit: from, to_unit: to, rate })
    }
    return { value: parsed }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)

    if (mode === 'plan' && name.trim().length < 1) {
      setError('Name this tariff plan — for example “MEPCO Home Tariff”.')
      return
    }
    if (label.trim().length < 1) {
      setError('Give this version a label, such as “Rates from July 2026”.')
      return
    }
    if (!effectiveFrom) {
      setError('Choose the date these rates take effect.')
      return
    }
    if (effectiveTo && effectiveTo < effectiveFrom) {
      setError('The end date must be on or after the start date.')
      return
    }

    const parsedSlabs = parseSlabs()
    if ('error' in parsedSlabs) {
      setError(parsedSlabs.error)
      return
    }

    const components: TariffVersionPayload['components'] = []
    for (let index = 0; index < charges.length; index += 1) {
      const row = charges[index]
      const amount = Number(row.amount)
      if (row.name.trim().length < 1) {
        setError(`Charge ${index + 1}: give the charge a name.`)
        return
      }
      if (row.amount.trim() === '' || !Number.isFinite(amount) || amount < 0) {
        setError(`Charge ${index + 1}: enter an amount of 0 or more.`)
        return
      }
      components.push({ name: row.name.trim(), kind: row.kind, amount })
    }

    setBusy(true)
    try {
      await onSubmit({
        planName: mode === 'plan' ? name.trim() : undefined,
        utilityName: mode === 'plan' ? utility.trim() || null : undefined,
        version: {
          label: label.trim(),
          effective_from: effectiveFrom,
          effective_to: effectiveTo || null,
          source_note: sourceNote.trim() || null,
          slabs: parsedSlabs.value,
          components,
        },
      })
      onOpenChange(false)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save this tariff.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!busy) onOpenChange(next) }}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {mode === 'plan' ? 'New tariff plan' : `Add a version${planName ? ` to ${planName}` : ''}`}
          </DialogTitle>
          <DialogDescription>
            Copy the slabs exactly as printed on your bill. Older versions stay saved so past
            estimates keep their original rates.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-1 flex flex-col gap-4" noValidate>
          {mode === 'plan' ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Plan name" htmlFor="tariff-plan-name">
                <Input
                  id="tariff-plan-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Home tariff"
                  className={inputBaseClass}
                  maxLength={80}
                  required
                />
              </FormField>
              <FormField label="Utility (optional)" htmlFor="tariff-utility">
                <Input
                  id="tariff-utility"
                  value={utility}
                  onChange={(event) => setUtility(event.target.value)}
                  placeholder="K-Electric, LESCO…"
                  className={inputBaseClass}
                  maxLength={80}
                />
              </FormField>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Version label" htmlFor="tariff-label">
              <Input
                id="tariff-label"
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                placeholder="Rates from July 2026"
                className={inputBaseClass}
                maxLength={80}
                required
              />
            </FormField>
            <FormField label="Source note (optional)" htmlFor="tariff-source">
              <Input
                id="tariff-source"
                value={sourceNote}
                onChange={(event) => setSourceNote(event.target.value)}
                placeholder="From the July bill"
                className={inputBaseClass}
                maxLength={200}
              />
            </FormField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Effective from" htmlFor="tariff-from">
              <Input
                id="tariff-from"
                type="date"
                value={effectiveFrom}
                onChange={(event) => setEffectiveFrom(event.target.value)}
                className={inputBaseClass}
                required
              />
            </FormField>
            <FormField
              label="Effective to (optional)"
              htmlFor="tariff-to"
              hint="Leave blank if these rates are still current."
            >
              <Input
                id="tariff-to"
                type="date"
                value={effectiveTo}
                min={effectiveFrom}
                onChange={(event) => setEffectiveTo(event.target.value)}
                className={inputBaseClass}
              />
            </FormField>
          </div>

          <fieldset className="rounded-xl bg-surface/70 p-4">
            <div className="flex items-center justify-between gap-3">
              <legend className="text-sm font-semibold text-forest">Rate slabs</legend>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addSlab}
                className="h-8 rounded-lg bg-card"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Add slab
              </Button>
            </div>
            <div className="mt-3 grid grid-cols-[1fr_1fr_1fr_auto] gap-2 px-1 text-[11px] font-semibold tracking-wide text-subtle">
              <span>From unit</span>
              <span>To unit</span>
              <span>Rs / unit</span>
              <span className="w-8" />
            </div>
            <div className="mt-1.5 flex flex-col gap-2">
              {slabs.map((slab, index) => (
                <div key={index} className="grid grid-cols-[1fr_1fr_1fr_auto] items-center gap-2">
                  <Input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    aria-label={`Slab ${index + 1} from unit`}
                    value={slab.from}
                    onChange={(event) => updateSlab(index, { from: event.target.value })}
                    className={COMPACT_INPUT}
                    required
                  />
                  <Input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    aria-label={`Slab ${index + 1} to unit`}
                    placeholder="No limit"
                    value={slab.to}
                    onChange={(event) => updateSlab(index, { to: event.target.value })}
                    className={COMPACT_INPUT}
                  />
                  <Input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    aria-label={`Slab ${index + 1} rate per unit`}
                    value={slab.rate}
                    onChange={(event) => updateSlab(index, { rate: event.target.value })}
                    className={COMPACT_INPUT}
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove slab ${index + 1}`}
                    onClick={() => removeSlab(index)}
                    disabled={slabs.length === 1}
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-subtle">
              Leave the last slab&apos;s “to” unit blank so it has no upper limit. Slabs must
              start at 0 and join end to end.
            </p>
          </fieldset>

          <fieldset className="rounded-xl bg-surface/70 p-4">
            <div className="flex items-center justify-between gap-3">
              <legend className="text-sm font-semibold text-forest">
                Fixed and other charges (optional)
              </legend>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setCharges((current) => [
                    ...current,
                    { name: '', kind: 'fixed', amount: '' },
                  ])
                }
                className="h-8 rounded-lg bg-card"
              >
                <Plus className="size-3.5" aria-hidden="true" />
                Add charge
              </Button>
            </div>

            {charges.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-subtle">
                Add a fixed monthly charge, a per-unit levy, or a percentage charge such as
                tax on energy charges.
              </p>
            ) : (
              <div className="mt-3 flex flex-col gap-3">
                {charges.map((charge, index) => (
                  <div key={index} className="rounded-lg bg-card p-3 ring-1 ring-forest/10">
                    <Input
                      aria-label={`Charge ${index + 1} name`}
                      placeholder="Fixed charges"
                      value={charge.name}
                      onChange={(event) => updateCharge(index, { name: event.target.value })}
                      className={COMPACT_INPUT}
                      maxLength={60}
                    />
                    <div className="mt-2 flex items-end gap-2">
                      <SelectField
                        aria-label={`Charge ${index + 1} type`}
                        value={charge.kind}
                        onChange={(value) =>
                          updateCharge(index, { kind: value as TariffComponentKind })
                        }
                        options={CHARGE_KIND_OPTIONS}
                        className="flex-1"
                      />
                      <Input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="any"
                        aria-label={`Charge ${index + 1} amount`}
                        placeholder="Amount"
                        value={charge.amount}
                        onChange={(event) => updateCharge(index, { amount: event.target.value })}
                        className={`${COMPACT_INPUT} w-28 shrink-0`}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove charge ${index + 1}`}
                        onClick={() =>
                          setCharges((current) =>
                            current.filter((_, rowIndex) => rowIndex !== index),
                          )
                        }
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </fieldset>

          <FormError message={error} />

          <DialogFooter className="-mx-4 -mb-4 mt-1">
            <Button
              type="button"
              variant="outline"
              className="h-9 rounded-xl"
              onClick={() => onOpenChange(false)}
              disabled={busy}
            >
              Cancel
            </Button>
            <Button type="submit" className="h-9 rounded-xl px-4" disabled={busy}>
              {busy ? 'Saving…' : mode === 'plan' ? 'Save tariff plan' : 'Save version'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
