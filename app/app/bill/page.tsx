import { BillView } from '@/components/bill/bill-view'
import { getAppContext, getBillPageData } from '@/lib/server/data'

export const metadata = { title: 'Bill calculator' }

export default async function BillPage() {
  const ctx = await getAppContext()
  const data = await getBillPageData(ctx)
  return <BillView initial={data} />
}
