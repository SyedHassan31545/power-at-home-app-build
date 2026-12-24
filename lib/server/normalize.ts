import type {
  TariffComponent,
  TariffComponentKind,
  TariffPlan,
  TariffSlab,
  TariffVersion,
} from '@/lib/types'

type NumericLike = number | string | null | undefined

export interface RawSlab {
  id?: string
  version_id?: string
  from_unit: NumericLike
  to_unit: NumericLike
  rate: NumericLike
  position?: number | null
}

export interface RawComponent {
  id?: string
  version_id?: string
  name?: string | null
  kind?: string | null
  amount: NumericLike
  position?: number | null
}

export interface RawVersion {
  id: string
  plan_id: string
  label: string
  effective_from: string
  effective_to: string | null
  source_note: string | null
  created_at: string
  slabs?: RawSlab[] | null
  components?: RawComponent[] | null
}

export interface RawPlan {
  id: string
  household_id: string
  name: string
  utility_name: string | null
  created_at: string
  versions?: RawVersion[] | null
}

export function toFinite(value: NumericLike, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function normalizeSlab(slab: RawSlab, index: number): TariffSlab {
  return {
    id: slab.id,
    version_id: slab.version_id,
    from_unit: toFinite(slab.from_unit),
    to_unit: slab.to_unit === null || slab.to_unit === undefined ? null : toFinite(slab.to_unit),
    rate: toFinite(slab.rate),
    position: slab.position ?? index + 1,
  }
}

function normalizeComponent(component: RawComponent, index: number): TariffComponent {
  const kind: TariffComponentKind =
    component.kind === 'fixed' || component.kind === 'per_unit' || component.kind === 'percent'
      ? component.kind
      : 'fixed'
  return {
    id: component.id,
    version_id: component.version_id,
    name: component.name?.trim() || 'Charge',
    kind,
    amount: toFinite(component.amount),
    position: component.position ?? index + 1,
  }
}

export function normalizeVersion(raw: RawVersion): TariffVersion {
  const slabs = (raw.slabs ?? [])
    .map(normalizeSlab)
    .sort((a, b) => a.position - b.position || a.from_unit - b.from_unit)
  const components = (raw.components ?? [])
    .map(normalizeComponent)
    .sort((a, b) => a.position - b.position)

  return {
    id: raw.id,
    plan_id: raw.plan_id,
    label: raw.label,
    effective_from: raw.effective_from,
    effective_to: raw.effective_to,
    source_note: raw.source_note,
    created_at: raw.created_at,
    slabs,
    components,
  }
}

export function normalizePlans(rows: RawPlan[]): TariffPlan[] {
  return rows.map((row) => ({
    id: row.id,
    household_id: row.household_id,
    name: row.name,
    utility_name: row.utility_name,
    created_at: row.created_at,
    versions: (row.versions ?? [])
      .map(normalizeVersion)
      .sort((a, b) => b.effective_from.localeCompare(a.effective_from)),
  }))
}

/** Picks the version that is in force on a given date, falling back to the latest one. */
export function pickActiveVersion(
  plan: TariffPlan | undefined,
  date: string,
): TariffVersion | null {
  if (!plan || plan.versions.length === 0) return null
  const sorted = [...plan.versions].sort((a, b) =>
    b.effective_from.localeCompare(a.effective_from),
  )
  const inForce = sorted.find(
    (version) =>
      version.effective_from <= date &&
      (version.effective_to === null || version.effective_to >= date),
  )
  return inForce ?? sorted[0]
}
