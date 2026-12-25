'use client'

import { useState } from 'react'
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

export interface ApplianceCategoryOption {
  id: string
  name: string
  icon: string
  default_watts: number
}

export interface AppliancePayload {
  category_id: string
  name: string
  watts: number
  quantity: number
  daily_hours: number
}

export interface EditableAppliance {
  id: string
  name: string
  categoryId: string
  watts: number
  quantity: number
  dailyHours: number
}

function initialValues(categories: ApplianceCategoryOption[], appliance: EditableAppliance | null) {
  if (appliance) {
    return {
      categoryId: appliance.categoryId,
      name: appliance.name,
      watts: String(appliance.watts),
      quantity: String(appliance.quantity),
      dailyHours: String(appliance.dailyHours),
    }
  }
  const first = categories[0]
  return {
    categoryId: first?.id ?? '',
    name: '',
    watts: first ? String(first.default_watts) : '',
    quantity: '1',
    dailyHours: '4',
  }
}

export function ApplianceFormDialog({
  open,
  onOpenChange,
  categories,
  appliance,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: ApplianceCategoryOption[]
  appliance: EditableAppliance | null
  onSubmit: (payload: AppliancePayload) => Promise<void>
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
        <ApplianceFormBody
          categories={categories}
          appliance={appliance}
          onSubmit={onSubmit}
          busy={busy}
          onBusyChange={setBusy}
          onClose={() => handleOpenChange(false)}
        />
      ) : null}
    </Dialog>
  )
}

function ApplianceFormBody({
  categories,
  appliance,
  onSubmit,
  busy,
  onBusyChange,
  onClose,
}: {
  categories: ApplianceCategoryOption[]
  appliance: EditableAppliance | null
  onSubmit: (payload: AppliancePayload) => Promise<void>
  busy: boolean
  onBusyChange: (busy: boolean) => void
  onClose: () => void
}) {
  const [initial] = useState(() => initialValues(categories, appliance))
  const [categoryId, setCategoryId] = useState(initial.categoryId)
  const [name, setName] = useState(initial.name)
  const [watts, setWatts] = useState(initial.watts)
  const [quantity, setQuantity] = useState(initial.quantity)
  const [dailyHours, setDailyHours] = useState(initial.dailyHours)
  const [error, setError] = useState<string | null>(null)

  const selectedCategory = categories.find((category) => category.id === categoryId)

  const handleCategoryChange = (nextId: string) => {
    setCategoryId(nextId)
    const nextCategory = categories.find((category) => category.id === nextId)
    const previousDefault = selectedCategory?.default_watts
    if (nextCategory && (!watts || Number(watts) === previousDefault)) {
      setWatts(String(nextCategory.default_watts))
    }
    if (nextCategory && !appliance && (!name || name === selectedCategory?.name)) {
      setName(nextCategory.name)
    }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    const wattsValue = Number(watts)
    const quantityValue = Number(quantity)
    const hoursValue = Number(dailyHours)

    if (!categoryId) {
      setError('Choose a category for this appliance.')
      return
    }
    if (name.trim().length < 1) {
      setError('Give this appliance a name — for example “Bedroom AC”.')
      return
    }
    if (!Number.isFinite(wattsValue) || wattsValue < 1) {
      setError('Enter a wattage of at least 1 W.')
      return
    }
    if (!Number.isInteger(quantityValue) || quantityValue < 1 || quantityValue > 100) {
      setError('Quantity must be a whole number between 1 and 100.')
      return
    }
    if (!Number.isFinite(hoursValue) || hoursValue < 0 || hoursValue > 24) {
      setError('Daily hours must be between 0 and 24.')
      return
    }

    onBusyChange(true)
    try {
      await onSubmit({
        category_id: categoryId,
        name: name.trim(),
        watts: wattsValue,
        quantity: quantityValue,
        daily_hours: hoursValue,
      })
      onClose()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save this appliance.')
    } finally {
      onBusyChange(false)
    }
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{appliance ? 'Edit appliance' : 'Add an appliance'}</DialogTitle>
        <DialogDescription>
          {appliance
            ? 'Update the wattage or hours — your estimates recalculate instantly.'
            : 'Use the rating on the appliance label or manual for the wattage.'}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="mt-2 flex flex-col gap-4" noValidate>
        <FormField label="Category" htmlFor="appliance-category">
          <SelectField
            id="appliance-category"
            value={categoryId}
            onChange={handleCategoryChange}
            options={categories.map((category) => ({
              value: category.id,
              label: category.name,
            }))}
            placeholder="Choose a category"
          />
        </FormField>

        <FormField label="Name" htmlFor="appliance-name">
          <Input
            id="appliance-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Bedroom AC"
            className={inputBaseClass}
            maxLength={80}
            required
          />
        </FormField>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="Watts per unit"
            htmlFor="appliance-watts"
            hint={
              selectedCategory
                ? `Typical for ${selectedCategory.name}: ${selectedCategory.default_watts} W`
                : undefined
            }
          >
            <Input
              id="appliance-watts"
              type="number"
              inputMode="decimal"
              min={1}
              max={100000}
              step="any"
              value={watts}
              onChange={(event) => setWatts(event.target.value)}
              className={inputBaseClass}
              required
            />
          </FormField>

          <FormField label="Quantity" htmlFor="appliance-quantity">
            <Input
              id="appliance-quantity"
              type="number"
              inputMode="numeric"
              min={1}
              max={100}
              step={1}
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              className={inputBaseClass}
              required
            />
          </FormField>
        </div>

        <FormField
          label="Hours used per day"
          htmlFor="appliance-hours"
          hint="Across all units of this appliance, between 0 and 24."
        >
          <Input
            id="appliance-hours"
            type="number"
            inputMode="decimal"
            min={0}
            max={24}
            step="0.5"
            value={dailyHours}
            onChange={(event) => setDailyHours(event.target.value)}
            className={inputBaseClass}
            required
          />
        </FormField>

        <FormError message={error} />

        <DialogFooter className="-mx-4 -mb-4 mt-1 sm:-mx-4">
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
            {busy ? 'Saving…' : appliance ? 'Save changes' : 'Add appliance'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  )
}
