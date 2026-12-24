import { AppliancesView } from '@/components/appliances/appliances-view'
import { getAppContext, getAppliancesPageData } from '@/lib/server/data'

export const metadata = { title: 'Appliances' }

export default async function AppliancesPage() {
  const ctx = await getAppContext()
  const data = await getAppliancesPageData(ctx)
  return <AppliancesView initial={data} />
}
