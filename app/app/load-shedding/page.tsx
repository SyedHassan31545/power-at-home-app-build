import { LoadSheddingView } from '@/components/load-shedding/load-shedding-view'
import { getAppContext, getLoadSheddingPageData } from '@/lib/server/data'

export const metadata = { title: 'Load shedding planner' }

export default async function LoadSheddingPage() {
  const ctx = await getAppContext()
  const data = await getLoadSheddingPageData(ctx)
  return <LoadSheddingView initial={data} />
}
