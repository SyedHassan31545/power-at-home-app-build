import { SolarView } from '@/components/solar/solar-view'
import { getAppContext, getSolarPageData } from '@/lib/server/data'

export const metadata = { title: 'Solar estimator' }

export default async function SolarPage() {
  const ctx = await getAppContext()
  const data = await getSolarPageData(ctx)
  return <SolarView initial={data} />
}
