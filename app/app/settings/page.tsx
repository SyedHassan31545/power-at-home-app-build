import { SettingsView } from '@/components/settings/settings-view'
import { getSettingsPageData } from '@/lib/server/data'

export const metadata = { title: 'Settings' }

export default async function SettingsPage() {
  const data = await getSettingsPageData()
  return <SettingsView profile={data.profile} email={data.email} />
}
