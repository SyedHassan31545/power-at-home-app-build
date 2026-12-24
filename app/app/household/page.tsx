import { HouseholdView } from '@/components/household/household-view'
import { getAppContext, getHouseholdPageData } from '@/lib/server/data'

export const metadata = { title: 'Household' }

export default async function HouseholdPage() {
  const ctx = await getAppContext()
  const data = await getHouseholdPageData(ctx)
  return <HouseholdView initial={data} />
}
