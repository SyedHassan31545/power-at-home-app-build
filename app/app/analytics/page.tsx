import {
  ChartNoAxesColumn,
  Clock,
  Lightbulb,
  ReceiptText,
  Sun,
  TrendingUp,
} from 'lucide-react'
import {
  CategoryDonut,
  DailyUsageChart,
} from '@/components/charts/analytics-charts'
import { UsageTrendChart } from '@/components/charts/usage-trend-chart'
import { Reveal } from '@/components/motion/reveal'
import {
  EmptyState,
  PageHeader,
  SectionCard,
  ShareBar,
  StatCard,
} from '@/components/shared/ui-bits'
import { Badge } from '@/components/ui/badge'
import { getAnalyticsData, getAppContext } from '@/lib/server/data'
import { formatKwh, formatNumber, formatPkr } from '@/lib/format'

export const metadata = { title: 'Analytics' }

const CATEGORY_ICONS = {
  usage: Lightbulb,
  tariff: ReceiptText,
  solar: Sun,
  data: ChartNoAxesColumn,
} as const

const PRIORITY_LABEL = {
  high: 'High impact',
  medium: 'Medium impact',
  low: 'Low impact',
} as const

export default async function AnalyticsPage() {
  const ctx = await getAppContext()
  const data = await getAnalyticsData(ctx)
  const units = data.unitPreference

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Analytics"
        description="Where your estimated units come from, how your logged usage tracks against them, and what to trim first."
      />

      <div className="stagger-children grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Estimated monthly"
          value={formatNumber(data.totalMonthlyKwh, 1)}
          ticker={{ value: data.totalMonthlyKwh, decimals: 1 }}
          unit={units === 'units' ? 'units' : 'kWh'}
          icon={ChartNoAxesColumn}
          tone="mint"
        />
        <StatCard
          label="Projected bill"
          value={data.projectedMonthlyBill !== null ? formatPkr(data.projectedMonthlyBill) : '—'}
          ticker={
            data.projectedMonthlyBill !== null
              ? { value: data.projectedMonthlyBill, prefix: 'Rs ' }
              : undefined
          }
          hint={
            data.effectiveRate !== null
              ? `At Rs ${data.effectiveRate.toFixed(2)} per unit`
              : 'Add a tariff or save a bill first'
          }
          tone="lime"
        />
        <StatCard
          label="Effective rate"
          value={data.effectiveRate !== null ? `Rs ${data.effectiveRate.toFixed(2)}` : '—'}
          ticker={
            data.effectiveRate !== null
              ? { value: data.effectiveRate, decimals: 2, prefix: 'Rs ' }
              : undefined
          }
          hint="Average cost per unit including charges"
        />
        <StatCard
          label="Days logged (30)"
          value={`${data.loggedDaysLast30}`}
          ticker={{ value: data.loggedDaysLast30 }}
          unit="/ 30"
          hint="Days with at least one usage log"
          tone="sky"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Reveal className="h-full lg:col-span-2">
          <SectionCard
            title="Daily logged usage"
            description="The last 30 days of logged hours converted to kWh. The dashed line is your inventory estimate."
            className="h-full"
          >
            {data.loggedDaysLast30 > 0 ? (
              <DailyUsageChart
                data={data.dailyTrend}
                estimatedDailyKwh={data.estimatedDailyKwh}
              />
            ) : (
              <EmptyState
                icon={Clock}
                title="No usage logged in the last 30 days"
                description="Log hours for your main appliances on the Appliances page and the daily chart will fill in."
              />
            )}
          </SectionCard>
        </Reveal>

        <Reveal delay={90} className="h-full">
          <SectionCard
            title="Category split"
            description="Estimated monthly consumption by appliance category."
            className="h-full"
          >
            {data.categories.length > 0 ? (
              <CategoryDonut data={data.categories} totalKwh={data.totalMonthlyKwh} />
            ) : (
              <p className="text-sm text-subtle">
                Add appliances to see how your usage splits across categories.
              </p>
            )}
          </SectionCard>
        </Reveal>
      </div>

      <SectionCard
        title="Estimated usage by appliance"
        description="Calculated from each appliance's wattage, quantity and daily hours over 30 days."
      >
        {data.breakdown.length > 0 ? (
          <>
            <ul className="flex flex-col gap-3 md:hidden">
              {data.breakdown.map((item, index) => (
                <li
                  key={item.id}
                  className="rounded-2xl bg-surface/70 p-4 ring-1 ring-foreground/5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">{item.name}</p>
                      <p className="text-xs text-subtle">{item.categoryName}</p>
                    </div>
                    <p className="tabular shrink-0 font-medium text-foreground">
                      {formatKwh(item.monthlyKwh, units)}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <ShareBar
                      share={item.share}
                      tone={index === 0 ? 'primary' : 'forest'}
                      delay={index * 80}
                    />
                    <span className="tabular w-10 shrink-0 text-right text-xs text-subtle">
                      {item.share}%
                    </span>
                  </div>
                  <div className="mt-2.5 flex items-baseline justify-between gap-3 text-xs text-subtle">
                    <span className="tabular">
                      {formatNumber(item.watts)} W × {item.quantity} ×{' '}
                      {formatNumber(item.dailyHours, 1)} h × 30
                    </span>
                    <span className="tabular shrink-0 font-medium text-foreground">
                      {data.effectiveRate !== null
                        ? formatPkr(item.monthlyKwh * data.effectiveRate)
                        : '—'}
                    </span>
                  </div>
                </li>
              ))}
              <li className="flex items-baseline justify-between gap-3 rounded-2xl bg-mint px-4 py-3 text-sm font-semibold text-foreground">
                <span>Total estimate</span>
                <span className="tabular text-right">
                  {formatKwh(data.totalMonthlyKwh, units)}
                  {data.projectedMonthlyBill !== null ? (
                    <span className="ml-2 text-subtle">
                      {formatPkr(data.projectedMonthlyBill)}
                    </span>
                  ) : null}
                </span>
              </li>
            </ul>

            <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs font-semibold tracking-wide text-subtle">
                  <th scope="col" className="py-2.5 pr-4">Appliance</th>
                  <th scope="col" className="py-2.5 pr-4">How it&apos;s calculated</th>
                  <th scope="col" className="py-2.5 pr-4 text-right">Monthly</th>
                  <th scope="col" className="py-2.5 pr-4 w-40">Share</th>
                  <th scope="col" className="py-2.5 text-right">Monthly cost</th>
                </tr>
              </thead>
              <tbody>
                {data.breakdown.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b border-border/60 transition-colors duration-200 last:border-0 hover:bg-surface/60"
                  >
                    <td className="py-3 pr-4">
                      <p className="font-medium text-foreground">{item.name}</p>
                      <p className="text-xs text-subtle">{item.categoryName}</p>
                    </td>
                    <td className="tabular py-3 pr-4 text-xs text-subtle">
                      {formatNumber(item.watts)} W × {item.quantity} ×{' '}
                      {formatNumber(item.dailyHours, 1)} h × 30
                    </td>
                    <td className="tabular py-3 pr-4 text-right font-medium text-foreground">
                      {formatKwh(item.monthlyKwh, units)}
                    </td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <ShareBar
                          share={item.share}
                          tone={index === 0 ? 'primary' : 'forest'}
                        />
                        <span className="tabular w-10 shrink-0 text-right text-xs text-subtle">
                          {item.share}%
                        </span>
                      </div>
                    </td>
                    <td className="tabular py-3 text-right text-foreground">
                      {data.effectiveRate !== null
                        ? formatPkr(item.monthlyKwh * data.effectiveRate)
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-border">
                  <td colSpan={2} className="py-3 pr-4 text-xs font-semibold tracking-wide text-subtle">
                    Total estimate
                  </td>
                  <td className="tabular py-3 pr-4 text-right font-semibold text-foreground">
                    {formatKwh(data.totalMonthlyKwh, units)}
                  </td>
                  <td />
                  <td className="tabular py-3 text-right font-semibold text-foreground">
                    {data.projectedMonthlyBill !== null
                      ? formatPkr(data.projectedMonthlyBill)
                      : '—'}
                  </td>
                </tr>
              </tfoot>
            </table>
            </div>
          </>
        ) : (
          <EmptyState
            icon={ChartNoAxesColumn}
            title="Nothing to break down yet"
            description="Add appliances with their wattage and daily hours to see exactly which ones drive your bill."
          />
        )}
      </SectionCard>

      <SectionCard
        title="Six-month history"
        description="Logged usage each month against what your current inventory predicts."
        action={
          <div className="hidden items-center gap-4 text-xs text-subtle sm:flex">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
              Logged
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-chart-2" />
              Estimated
            </span>
          </div>
        }
      >
        <UsageTrendChart data={data.monthlyHistory} />
      </SectionCard>

      <SectionCard
        title="Recommendations"
        description="Rule-based tips built from the appliances you entered. Each one shows its working — and your data, not a guess."
      >
        {data.recommendations.length > 0 ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {data.recommendations.map((tip) => {
              const Icon = CATEGORY_ICONS[tip.category]
              return (
                <li
                  key={tip.id}
                  className="flex flex-col gap-3 rounded-2xl bg-surface/70 p-4 ring-1 ring-foreground/5 transition-all duration-300 hover:-translate-y-0.5 hover:bg-surface hover:ring-foreground/10"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-primary ring-1 ring-foreground/10">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <Badge
                      variant="outline"
                      className={
                        tip.priority === 'high'
                          ? 'border-primary/30 bg-mint text-foreground'
                          : 'border-border bg-card text-subtle'
                      }
                    >
                      {PRIORITY_LABEL[tip.priority]}
                    </Badge>
                  </div>
                  <div>
                    <h3 className="font-display font-semibold text-foreground">{tip.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-subtle">{tip.description}</p>
                    <p className="mt-2 text-sm leading-relaxed text-foreground">{tip.action}</p>
                  </div>
                  {tip.monthlyKwhSavings > 0 ? (
                    <div className="mt-auto flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-border/70 pt-3">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                        <TrendingUp className="size-3.5 text-primary" aria-hidden="true" />
                        Saves about {formatNumber(tip.monthlyKwhSavings, 1)} kWh/month
                      </span>
                      {tip.monthlyPkrSavings !== null ? (
                        <span className="tabular text-xs text-subtle">
                          ≈ {formatPkr(tip.monthlyPkrSavings)}/month
                        </span>
                      ) : (
                        <span className="text-xs text-subtle">
                          Add a tariff to price this saving
                        </span>
                      )}
                    </div>
                  ) : null}
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="text-sm text-subtle">
            No recommendations right now — your inventory is efficient or empty.
          </p>
        )}
      </SectionCard>
    </div>
  )
}
