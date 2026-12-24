import { z } from 'zod'
import { daysBetween, isValidDateString } from '@/lib/dates'
import { calculateBill } from '@/lib/calc/bill'

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

function optionalText(max: number) {
  return z
    .union([z.string(), z.null(), z.undefined()])
    .transform((value) => {
      const trimmed = (value ?? '').trim()
      return trimmed.length > 0 ? trimmed : null
    })
    .refine((value) => value === null || value.length <= max, {
      message: `Keep this under ${max} characters.`,
    })
}

const dateString = z
  .string()
  .trim()
  .refine((value) => DATE_ONLY.test(value) && isValidDateString(value), {
    message: 'Enter a valid date.',
  })

function optionalDate() {
  return z
    .union([z.string(), z.null(), z.undefined()])
    .transform((value) => {
      const trimmed = (value ?? '').trim()
      return trimmed.length > 0 ? trimmed : null
    })
    .refine((value) => value === null || isValidDateString(value), {
      message: 'Enter a valid date.',
    })
}

const uuid = z.string().trim().uuid('Invalid reference.')

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(1, 'Enter your name.').max(120),
  phone: optionalText(30),
  city: optionalText(80),
  preferred_units: z.enum(['kWh', 'units'], { message: 'Choose kWh or units.' }),
})

const householdFields = {
  name: z.string().trim().min(2, 'Household name needs at least 2 characters.').max(80),
  city: optionalText(80),
  household_size: z.coerce
    .number({ message: 'Household size must be a number.' })
    .int('Household size must be a whole number.')
    .min(1, 'Household size must be at least 1.')
    .max(50, 'Household size can be at most 50.'),
}

export const householdCreateSchema = z.object(householdFields)
export const householdUpdateSchema = z.object(householdFields)

export const joinHouseholdSchema = z.object({
  code: z
    .string()
    .trim()
    .min(4, 'Enter the invite code.')
    .max(16, 'That invite code is too long.')
    .transform((value) => value.toUpperCase())
    .refine((value) => /^[A-Z0-9-]+$/.test(value), {
      message: 'Invite codes use letters and numbers only.',
    }),
})

export const applianceSchema = z.object({
  category_id: z.string().trim().min(1, 'Choose a category.').max(40),
  name: z.string().trim().min(1, 'Give this appliance a name.').max(80),
  watts: z.coerce
    .number({ message: 'Enter the wattage as a number.' })
    .min(1, 'Wattage must be at least 1 W.')
    .max(100000, 'Wattage looks too high.'),
  quantity: z.coerce
    .number({ message: 'Enter the quantity as a number.' })
    .int('Quantity must be a whole number.')
    .min(1, 'Quantity must be at least 1.')
    .max(100, 'Quantity can be at most 100.'),
  daily_hours: z.coerce
    .number({ message: 'Enter the daily hours as a number.' })
    .min(0, 'Daily hours cannot be negative.')
    .max(24, 'Daily hours cannot exceed 24.'),
})

export const applianceUpdateSchema = applianceSchema.partial().refine(
  (value) => Object.keys(value).length > 0,
  { message: 'Nothing to update.' },
)

export const usageSchema = z.object({
  appliance_id: uuid,
  entry_date: dateString,
  hours: z.coerce
    .number({ message: 'Enter hours as a number.' })
    .min(0, 'Hours cannot be negative.')
    .max(24, 'Hours cannot exceed 24 in a day.'),
  quantity: z.coerce
    .number({ message: 'Enter a quantity as a number.' })
    .int('Quantity must be a whole number.')
    .min(1, 'Quantity must be at least 1.')
    .max(100, 'Quantity can be at most 100.'),
})

export const usageUpdateSchema = z
  .object({
    hours: usageSchema.shape.hours,
    quantity: usageSchema.shape.quantity,
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, { message: 'Nothing to update.' })

const tariffSlabSchema = z.object({
  from_unit: z.coerce
    .number({ message: 'Enter slab start units.' })
    .min(0, 'Slab start cannot be negative.')
    .max(1_000_000),
  to_unit: z
    .union([z.string(), z.number(), z.null(), z.undefined()])
    .transform((value) => {
      if (value === null || value === undefined || value === '') return null
      const num = Number(value)
      return Number.isFinite(num) ? num : Number.NaN
    })
    .refine((value) => value === null || (Number.isFinite(value) && value >= 0), {
      message: 'Enter a valid slab end or leave it blank for no limit.',
    }),
  rate: z.coerce
    .number({ message: 'Enter a rate for each slab.' })
    .min(0, 'Rates cannot be negative.')
    .max(100000),
})

const tariffComponentSchema = z.object({
  name: z.string().trim().min(1, 'Name each charge.').max(60),
  kind: z.enum(['fixed', 'per_unit', 'percent'], {
    message: 'Charge type must be fixed, per unit or percent.',
  }),
  amount: z.coerce
    .number({ message: 'Enter a charge amount.' })
    .min(0, 'Charge amounts cannot be negative.')
    .max(100_000_000),
})

export const tariffVersionSchema = z
  .object({
    label: z.string().trim().min(1, 'Give this tariff version a label.').max(80),
    effective_from: dateString,
    effective_to: optionalDate(),
    source_note: optionalText(200),
    slabs: z
      .array(tariffSlabSchema)
      .min(1, 'Add at least one rate slab.')
      .max(20, 'Keep slabs to 20 or fewer.'),
    components: z
      .array(tariffComponentSchema)
      .max(20, 'Keep charges to 20 or fewer.')
      .default([]),
  })
  .superRefine((value, ctx) => {
    if (value.effective_to && value.effective_to < value.effective_from) {
      ctx.addIssue({
        code: 'custom',
        path: ['effective_to'],
        message: 'Effective end date must be on or after the start date.',
      })
    }
    const probeUnits = 100
    const check = calculateBill(
      probeUnits,
      value.slabs.map((slab) => ({
        fromUnit: slab.from_unit,
        toUnit: slab.to_unit,
        rate: slab.rate,
      })),
      [],
    )
    const structuralIssues = check.errors.filter(
      (message) => !message.includes(String(probeUnits)),
    )
    for (const message of structuralIssues) {
      ctx.addIssue({ code: 'custom', path: ['slabs'], message })
    }
    if (!check.valid && structuralIssues.length === 0) {
      // Slabs may simply stop below 100 units; that is fine at creation time.
      const slabsSorted = [...value.slabs].sort((a, b) => a.from_unit - b.from_unit)
      if (slabsSorted[0]?.from_unit !== 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['slabs'],
          message: 'The first slab must start at 0 units.',
        })
      }
    }
  })

export const tariffCreateSchema = z.object({
  name: z.string().trim().min(1, 'Name this tariff plan.').max(80),
  utility_name: optionalText(80),
  version: tariffVersionSchema,
})

const billBaseSchema = z.object({
  tariff_version_id: uuid,
  units: z.coerce
    .number({ message: 'Enter units consumed as a number.' })
    .min(0, 'Units cannot be negative.')
    .max(1_000_000, 'Units look unrealistically high.'),
  billing_period_start: dateString,
  billing_period_end: dateString,
  notes: optionalText(240),
})

export const billEstimateSchema = billBaseSchema.superRefine((value, ctx) => {
  if (value.billing_period_end < value.billing_period_start) {
    ctx.addIssue({
      code: 'custom',
      path: ['billing_period_end'],
      message: 'Billing period end must be on or after the start date.',
    })
    return
  }
  if (daysBetween(value.billing_period_start, value.billing_period_end) > 31) {
    ctx.addIssue({
      code: 'custom',
      path: ['billing_period_end'],
      message: 'Keep the billing period to 31 days or less.',
    })
  }
})

const dateTimeString = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(Date.parse(value)), { message: 'Enter a valid date and time.' })

export const loadSheddingSchema = z
  .object({
    title: z.string().trim().min(1, 'Give this slot a title.').max(80),
    area_note: optionalText(120),
    starts_at: dateTimeString,
    ends_at: dateTimeString,
    notes: optionalText(240),
  })
  .refine((value) => Date.parse(value.ends_at) > Date.parse(value.starts_at), {
    message: 'The end time must be after the start time.',
    path: ['ends_at'],
  })

export const loadSheddingUpdateSchema = z
  .object({
    title: z.string().trim().min(1, 'Give this slot a title.').max(80),
    area_note: optionalText(120),
    starts_at: dateTimeString,
    ends_at: dateTimeString,
    notes: optionalText(240),
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, { message: 'Nothing to update.' })

export const solarSchema = z.object({
  monthly_units: z.coerce
    .number({ message: 'Enter monthly units as a number.' })
    .min(1, 'Enter at least 1 unit for the month.')
    .max(1_000_000),
  monthly_bill: z.coerce
    .number({ message: 'Enter the monthly bill as a number.' })
    .min(0, 'Monthly bill cannot be negative.')
    .max(100_000_000),
  system_kw: z.coerce
    .number({ message: 'Enter system size as a number.' })
    .min(0.1, 'System size must be at least 0.1 kW.')
    .max(500, 'System size looks unrealistically large.'),
  installation_cost: z.coerce
    .number({ message: 'Enter installation cost as a number.' })
    .min(0, 'Installation cost cannot be negative.')
    .max(10_000_000_000),
  generation_per_kw: z.coerce.number().min(1).max(1000).optional(),
  self_consumption_pct: z.coerce.number().gt(0, 'Self-consumption must be above 0%.').max(100).optional(),
  lifetime_years: z.coerce.number().int().min(1).max(40).optional(),
  degradation_pct: z.coerce.number().min(0).max(5).optional(),
  tariff_inflation_pct: z.coerce.number().min(0).max(25).optional(),
})

export function parseOrError<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value)
  if (!result.success) {
    throw new Error(result.error.issues[0]?.message ?? 'Invalid input.')
  }
  return result.data
}
