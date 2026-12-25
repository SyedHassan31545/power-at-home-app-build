import Link from 'next/link'
import {
  CalendarClock,
  ChartNoAxesColumn,
  Clock,
  History,
  Plug,
  ReceiptText,
  Sun,
  Users,
} from 'lucide-react'
import { UsageTrendChart } from '@/components/charts/usage-trend-chart'
import { NumberTicker } from '@/components/motion/number-ticker'
import {
  EmptyState,
  PageHeader,
  SectionCard,
  ShareBar,
  StatCard,
} from '@/components/shared/ui-bits'
import { buttonVariants } from '@/components/ui/button'
import { getAppContext, getDashboardData } from '@/lib/server/data'
import { formatDate, formatDateTime, formatTime, todayInKarachi } from '@/lib/dates'
import { formatKwh, formatNumber, formatPkr } from '@/lib/format'

export const metadata = { title: 'Dashboard' }

const ACTIVITY_ICONS = {
  usage: Plug,
  bill: ReceiptText,
  solar: Sun,
  schedule: Clock,
} as const

export default async function DashboardPage() {
  const ctx = await getAppContext()
  const data = await getDashboardData(ctx)
  const units = data.unitPreference
  const unitLabel = units === 'units' ? 'units' : 'kWh'

  const displayName = ctx.profile?.full_name?.trim() || ctx.user.email?.split('@')[0] || 'there'
  const firstName = displayName.split(/\s+/)[0]

  const now = new Date()
  const nowMs = now.getTime()
  const today = todayInKarachi(now)

  const monthDelta =
    data.lastMonthLoggedKwh > 0
      ? Math.round(
          ((data.thisMonthLoggedKwh - data.lastMonthLoggedKwh) / data.lastMonthLoggedKwh) * 100,
        )
      : null

  const nextOutage = data.nextOutage
  const outageActive =
    nextOutage !== null &&
    Date.parse(nextOutage.startsAt) <= nowMs &&
    Date.parse(nextOutage.endsAt) >= nowMs
  const outageToday = nextOutage !== null && todayInKarachi(new Date(nextOutage.startsAt)) === today
  const outageHours =
    nextOutage !== null
      ? Math.round(
          ((Date.parse(nextOutage.endsAt) - Date.parse(nextOutage.startsAt)) / 3_600_000) * 10,
        ) / 10
      : null

  const todayProgress =
    data.dailyAverageKwh > 0
      ? Math.min(100, Math.round((data.todayLoggedKwh / data.dailyAverageKwh) * 100))
      : 0

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={`Salam, ${firstName}`}
        description={`Where ${ctx.household.name} stands on energy right now.`}
        actions={
          <>
            <Link
              href="/app/appliances"
              className={buttonVariants({
                variant: 'outline',
                size: 'lg',
                className: 'h-10 rounded-xl bg-card px-4 font-semibold',
              })}
            >
              <Plug className="size-4" aria-hidden="true" />
              Log usage
            </Link>
            <Link
              href="/app/bill"
              className={buttonVariants({
                size: 'lg',
                className: 'h-10 rounded-xl px-4 font-semibold',
              })}
            >
              <ReceiptText className="size-4" aria-hidden="true" />
              Bill estimate
            </Link>
          </>
        }
      />

      <section className="relative overflow-hidden rounded-3xl bg-forest p-6 text-ivory sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        />
        <div className="relative grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-ivory/55 uppercase">
              Estimated monthly usage
            </p>
            <p className="tabular mt-3 font-display text-5xl leading-none font-semibold text-lime sm:text-6xl">
              <NumberTicker
                value={data.totalMonthlyKwh}
                decimals={data.totalMonthlyKwh < 100 ? 1 : 0}
              />
              <span className="ml-2 text-xl font-medium text-ivory/65 sm:text-2xl">
                {units === 'units' ? 'units' : 'kWh'}
              </span>
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory/70">
              {data.applianceCount > 0
                ? `Built from ${data.applianceCount} appliance${data.applianceCount === 1 ? '' : 's'} and the daily hours you entered.`
                : 'Add the appliances in your home to see what your month really costs.'}
            </p>
            {data.applianceCount > 0 && data.dailyAverageKwh > 0 ? (
              <div className="mt-5 max-w-sm">
                <div className="flex items-baseline justify-between gap-3 text-xs text-ivory/65">
                  <span>Logged today vs daily estimate</span>
                  <span className="tabular text-ivory/90">
                    {formatNumber(data.todayLoggedKwh, 2)} of{' '}
                    {formatNumber(data.dailyAverageKwh, 2)} {unitLabel}
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ivory/15">
                  <div
                    className="bar-grow h-full rounded-full bg-lime"
                    style={{ width: `${Math.max(todayProgress, 2)}%`, animationDelay: '200ms' }}
                  />
                </div>
              </div>
            ) : null}
            {data.applianceCount === 0 ? (
              <Link
                href="/app/appliances"
                className={buttonVariants({
                  size: 'lg',
                  className: 'mt-5 h-10 rounded-xl bg-lime px-4 font-semibold text-forest hover:bg-lime/85',
                })}
              >
                Add your appliances
              </Link>
            ) : null}
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-ivory/10 pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <div className="col-span-2">
              <dt className="text-xs font-semibold tracking-wide text-ivory/55 uppercase">
                Projected bill
              </dt>
              <dd className="tabular mt-1.5 font-display text-3xl font-semibold text-ivory">
                {data.projectedBill !== null ? (
                  <NumberTicker value={data.projectedBill} prefix="Rs " duration={1100} />
                ) : (
                  'Not priced yet'
                )}
              </dd>
              <p className="mt-1.5 text-xs leading-relaxed text-ivory/60">
                {data.effectiveRate !== null && data.projectedBill !== null ? (
                  <>At your effective rate of Rs {data.effectiveRate.toFixed(2)} per unit.</>
                ) : (
                  <>
                    Your estimate is not priced because there is no tariff yet.{' '}
                    <Link href="/app/bill" className="font-medium text-lime underline underline-offset-4">
                      Add tariff slabs
                    </Link>
                  </>
                )}
              </p>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wide text-ivory/55 uppercase">
                Daily average
              </dt>
              <dd className="tabular mt-1.5 font-display text-2xl font-semibold text-ivory">
                <NumberTicker value={data.dailyAverageKwh} decimals={2} />
                <span className="ml-1 text-sm font-medium text-ivory/60">{unitLabel}</span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wide text-ivory/55 uppercase">
                Logged today
              </dt>
              <dd className="tabular mt-1.5 font-display text-2xl font-semibold text-ivory">
                <NumberTicker value={data.todayLoggedKwh} decimals={2} />
                <span className="ml-1 text-sm font-medium text-ivory/60">{unitLabel}</span>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Logged today"
          value={formatNumber(data.todayLoggedKwh, 2)}
          unit={unitLabel}
          hint="From your usage log for today"
          icon={Plug}
          tone="mint"
        />
        <StatCard
          label="This month logged"
          value={formatNumber(data.thisMonthLoggedKwh, 1)}
          unit={unitLabel}
          hint={
            monthDelta === null
              ? 'No logged usage last month to compare'
              : `${monthDelta >= 0 ? '+' : ''}${monthDelta}% vs the same total last month`
          }
          icon={ChartNoAxesColumn}
          tone="sky"
        />
        <StatCard
          label="Last month logged"
          value={formatNumber(data.lastMonthLoggedKwh, 1)}
          unit={unitLabel}
          hint="Hours logged × appliance wattage"
          icon={History}
        />
        <StatCard
          label="Active members"
          value={formatNumber(data.activeMemberCount, 0)}
          hint="Sharing this household ledger"
          icon={Users}
          tone="lime"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <SectionCard
          title="Logged usage vs estimate"
          description="Actual hours you logged each month against what your appliance inventory predicts."
          className="lg:col-span-2"
          action={
            <div className="hidden items-center gap-4 text-xs text-subtle sm:flex">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
                Logged
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-forest" />
                Estimated
              </span>
            </div>
          }
        >
          <UsageTrendChart data={data.monthlyTrend} />
        </SectionCard>

        <SectionCard
          title="Next load shedding"
          description="Keep this updated so you can plan cooling and cooking around outages."
          action={
            <Link
              href="/app/load-shedding"
              className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
            >
              Planner
            </Link>
          }
        >
          {nextOutage ? (
            <div className="flex flex-1 flex-col gap-4">
              <div>
                <span
                  className={
                    outageActive
                      ? 'inline-flex rounded-full bg-lime px-2.5 py-1 text-[11px] font-semibold text-forest'
                      : 'inline-flex rounded-full bg-mint px-2.5 py-1 text-[11px] font-semibold text-forest'
                  }
                >
                  {outageActive ? 'Happening now' : 'Upcoming'}
                </span>
                <p className="mt-2.5 font-display text-lg font-semibold text-forest">
                  {nextOutage.title}
                </p>
                {nextOutage.areaNote ? (
                  <p className="mt-0.5 text-sm text-subtle">{nextOutage.areaNote}</p>
                ) : null}
              </div>
              <dl className="space-y-2.5 text-sm">
                <div className="flex items-center gap-2.5">
                  <CalendarClock className="size-4 text-primary" aria-hidden="true" />
                  <dt className="sr-only">Date</dt>
                  <dd className="text-forest">
                    {outageActive ? 'Today' : outageToday ? 'Today' : formatDate(nextOutage.startsAt)}
                  </dd>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="size-4 text-primary" aria-hidden="true" />
                  <dt className="sr-only">Time</dt>
                  <dd className="tabular text-forest">
                    {outageActive
                      ? `Until ${formatTime(nextOutage.endsAt)}`
                      : `${formatTime(nextOutage.startsAt)} – ${formatTime(nextOutage.endsAt)}`}
                    {outageHours ? (
                      <span className="ml-2 text-xs text-subtle">{outageHours} h</span>
                    ) : null}
                  </dd>
                </div>
              </dl>
              {data.upcomingOutageCount > 1 ? (
                <p className="mt-auto text-xs text-subtle">
                  {data.upcomingOutageCount - 1} more upcoming slot
                  {data.upcomingOutageCount - 1 === 1 ? '' : 's'} in the planner.
                </p>
              ) : null}
            </div>
          ) : (
            <EmptyState
              icon={Clock}
              title="No outages scheduled"
              description="Add your area's load shedding slots to see the next cut here."
              action={
                <Link
                  href="/app/load-shedding"
                  className={buttonVariants({ size: 'sm', className: 'rounded-lg px-3' })}
                >
                  Add a slot
                </Link>
              }
            />
          )}
        </SectionCard>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <SectionCard
          title="Biggest loads"
          description="Estimated monthly consumption by appliance."
          className="lg:col-span-2"
          action={
            <Link
              href="/app/analytics"
              className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
            >
              Full breakdown
            </Link>
          }
        >
          {data.topAppliances.length > 0 ? (
            <ul className="flex flex-col gap-4">
              {data.topAppliances.map((appliance, index) => (
                <li key={appliance.id} className="flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="flex items-baseline gap-3">
                      <span className="tabular text-xs font-semibold text-subtle">
                        0{index + 1}
                      </span>
                      <span className="font-medium text-forest">{appliance.name}</span>
                    </span>
                    <span className="tabular text-sm text-forest">
                      {formatKwh(appliance.monthlyKwh, units)}
                      <span className="ml-2 text-xs text-subtle">{appliance.share}%</span>
                    </span>
                  </div>
                  <ShareBar
                    share={appliance.share}
                    tone={index === 0 ? 'primary' : 'forest'}
                    delay={index * 90}
                  />
                  <p className="text-xs text-subtle">
                    {formatNumber(appliance.watts)} W × {appliance.quantity} ×{' '}
                    {formatNumber(appliance.dailyHours, 1)} h/day
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={Plug}
              title="No appliances yet"
              description="Add what runs in your home — fans, fridge, AC, lights — to see where the units go."
              action={
                <Link
                  href="/app/appliances"
                  className={buttonVariants({ size: 'sm', className: 'rounded-lg px-3' })}
                >
                  Add appliances
                </Link>
              }
            />
          )}
        </SectionCard>

        <div className="flex flex-col gap-5">
          <SectionCard
            title="Latest bill estimate"
            action={
              <Link
                href="/app/bill"
                className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
              >
                Open
              </Link>
            }
          >
            {data.latestEstimate ? (
              <div>
                <p className="tabular font-display text-2xl font-semibold text-forest">
                  {formatPkr(data.latestEstimate.totalAmount)}
                </p>
                <p className="mt-1 text-sm text-subtle">
                  {formatNumber(data.latestEstimate.units, 0)} units ·{' '}
                  {formatDate(data.latestEstimate.periodStart)} –{' '}
                  {formatDate(data.latestEstimate.periodEnd, { year: undefined })}
                </p>
                <p className="mt-2 text-xs text-subtle">
                  {data.latestEstimate.tariffLabel
                    ? `Tariff: ${data.latestEstimate.tariffLabel}`
                    : 'Saved estimate'}
                </p>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-subtle">
                No saved estimate yet. Enter your slabs once and calculate a bill line by line.
              </p>
            )}
          </SectionCard>

          <SectionCard
            title="Solar snapshot"
            action={
              <Link
                href="/app/solar"
                className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
              >
                Open
              </Link>
            }
          >
            {data.latestSolar ? (
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-subtle">System size</dt>
                  <dd className="tabular mt-0.5 font-display text-lg font-semibold text-forest">
                    {formatNumber(data.latestSolar.systemKw, 1)} kW
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-subtle">Payback</dt>
                  <dd className="tabular mt-0.5 font-display text-lg font-semibold text-forest">
                    {data.latestSolar.paybackYears !== null
                      ? `${formatNumber(data.latestSolar.paybackYears, 1)} yrs`
                      : '—'}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-xs text-subtle">Estimated annual bill offset</dt>
                  <dd className="tabular mt-0.5 text-sm font-medium text-forest">
                    {formatPkr(data.latestSolar.annualSavings)}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="text-sm leading-relaxed text-subtle">
                Curious what rooftop solar would pay back? Size a system from your monthly units.
              </p>
            )}
          </SectionCard>
        </div>
      </div>

      <SectionCard
        title="Recent activity"
        description="The latest usage logs, estimates and schedule changes in this household."
      >
        {data.recentActivity.length > 0 ? (
          <ul className="divide-y divide-border/70">
            {data.recentActivity.map((item) => {
              const Icon = ACTIVITY_ICONS[item.kind]
              return (
                <li key={item.id} className="flex items-center gap-3.5 py-3 first:pt-0 last:pb-0">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-mint text-primary">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-forest">{item.title}</p>
                    <p className="truncate text-xs text-subtle">{item.detail}</p>
                  </div>
                  <span className="shrink-0 text-xs whitespace-nowrap text-subtle">
                    {formatDateTime(item.at)}
                  </span>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="text-sm text-subtle">
            Nothing here yet — log usage or save an estimate and it will show up.
          </p>
        )}
      </SectionCard>
    </div>
  )
}
