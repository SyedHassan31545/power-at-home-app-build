import { calculateBill, validateVersionPeriod, type BillResult } from '@/lib/calc/bill'
import type { TariffVersion } from '@/lib/types'
import type { SupabaseServer } from './auth'
import { normalizeVersion } from './normalize'
import { ApiError, mapDatabaseError } from './errors'

export interface BillContext {
  version: TariffVersion
  planName: string
}

export async function loadVersionForBill(
  supabase: SupabaseServer,
  versionId: string,
  householdId: string,
): Promise<BillContext> {
  const { data: versionRow, error } = await supabase
    .from('tariff_versions')
    .select('*, slabs:tariff_slabs(*), components:tariff_components(*)')
    .eq('id', versionId)
    .maybeSingle()
  if (error) throw mapDatabaseError(error)
  if (!versionRow) throw new ApiError(404, 'That tariff version was not found.')

  const { data: plan, error: planError } = await supabase
    .from('tariff_plans')
    .select('id, name, household_id')
    .eq('id', versionRow.plan_id)
    .maybeSingle()
  if (planError) throw mapDatabaseError(planError)
  if (!plan || plan.household_id !== householdId) {
    throw new ApiError(404, 'That tariff version was not found in your household.')
  }

  return { version: normalizeVersion(versionRow as never), planName: plan.name }
}

export function periodIssue(
  version: Pick<TariffVersion, 'label' | 'effective_from' | 'effective_to'>,
  start: string,
  end: string,
): string | null {
  return validateVersionPeriod(version, start, end)
}

export function computeBillForVersion(
  version: TariffVersion,
  units: number,
  period?: { start: string; end: string },
): BillResult {
  if (period) {
    const issue = periodIssue(version, period.start, period.end)
    if (issue) {
      return {
        valid: false,
        errors: [issue],
        units,
        lines: [],
        energyCharges: 0,
        fixedCharges: 0,
        perUnitCharges: 0,
        percentCharges: 0,
        totalAmount: 0,
        averageRate: 0,
      }
    }
  }

  return calculateBill(
    units,
    version.slabs.map((slab) => ({
      fromUnit: slab.from_unit,
      toUnit: slab.to_unit,
      rate: slab.rate,
    })),
    version.components.map((component) => ({
      name: component.name,
      kind: component.kind,
      amount: component.amount,
    })),
  )
}
