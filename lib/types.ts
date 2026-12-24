export type UnitPreference = 'kWh' | 'units'
export type HouseholdRole = 'owner' | 'member'
export type MembershipStatus = 'active' | 'left'
export type TariffComponentKind = 'fixed' | 'per_unit' | 'percent'
export type BillLineKind = 'slab' | 'fixed' | 'per_unit' | 'percent'

export interface Profile {
  id: string
  full_name: string | null
  phone: string | null
  city: string | null
  preferred_units: UnitPreference
  currency: string
  timezone: string
  created_at: string
  updated_at: string
}

export interface Household {
  id: string
  name: string
  city: string | null
  household_size: number
  invite_code: string
  owner_id: string
  created_at: string
  updated_at: string
}

export interface HouseholdMember {
  user_id: string
  full_name: string | null
  role: HouseholdRole
  status: MembershipStatus
  joined_at: string
}

export interface Membership {
  id: string
  household_id: string
  user_id: string
  role: HouseholdRole
  status: MembershipStatus
  joined_at: string
}

export interface ApplianceCategory {
  id: string
  name: string
  icon: string
  default_watts: number
  sort_order: number
}

export interface Appliance {
  id: string
  household_id: string
  category_id: string
  name: string
  watts: number
  quantity: number
  daily_hours: number
  created_by: string
  created_at: string
  updated_at: string
}

export interface ApplianceWithCategory extends Appliance {
  category: ApplianceCategory | null
}

export interface UsageEntry {
  id: string
  household_id: string
  appliance_id: string
  entry_date: string
  hours: number
  quantity: number
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface UsageEntryWithAppliance extends UsageEntry {
  appliance: { id: string; name: string; category_id: string } | null
}

export interface TariffSlab {
  id?: string
  version_id?: string
  from_unit: number
  to_unit: number | null
  rate: number
  position: number
}

export interface TariffComponent {
  id?: string
  version_id?: string
  name: string
  kind: TariffComponentKind
  amount: number
  position: number
}

export interface TariffVersion {
  id: string
  plan_id: string
  label: string
  effective_from: string
  effective_to: string | null
  source_note: string | null
  created_at: string
  slabs: TariffSlab[]
  components: TariffComponent[]
}

export interface TariffPlan {
  id: string
  household_id: string
  name: string
  utility_name: string | null
  created_at: string
  versions: TariffVersion[]
}

export interface BillEstimate {
  id: string
  household_id: string
  tariff_version_id: string | null
  tariff_label: string | null
  tariff_effective_from: string | null
  tariff_effective_to: string | null
  billing_period_start: string
  billing_period_end: string
  units: number
  energy_charges: number
  fixed_charges: number
  per_unit_charges: number
  percent_charges: number
  total_amount: number
  currency: string
  notes: string | null
  created_by: string
  created_at: string
}

export interface BillEstimateLine {
  id: string
  estimate_id: string
  label: string
  kind: BillLineKind
  quantity: number
  rate: number
  amount: number
  position: number
}

export interface BillEstimateWithLines extends BillEstimate {
  lines: BillEstimateLine[]
}

export interface LoadSheddingSchedule {
  id: string
  household_id: string
  title: string
  area_note: string | null
  starts_at: string
  ends_at: string
  notes: string | null
  source: string
  created_by: string
  created_at: string
  updated_at: string
}

export interface SolarEstimate {
  id: string
  household_id: string
  monthly_units: number
  monthly_bill: number
  system_kw: number
  installation_cost: number
  generation_per_kw: number
  self_consumption_pct: number
  monthly_generation: number
  monthly_savings: number
  annual_savings: number
  payback_years: number | null
  lifetime_net_savings: number
  assumptions: Record<string, number | string>
  created_by: string
  created_at: string
}

export interface TariffVersionPayload {
  label: string
  effective_from: string
  effective_to: string | null
  source_note: string | null
  slabs: { from_unit: number; to_unit: number | null; rate: number }[]
  components: { name: string; kind: TariffComponentKind; amount: number }[]
}
