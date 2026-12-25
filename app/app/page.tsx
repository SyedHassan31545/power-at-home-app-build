import Link from 'next/link'
import {
  ArrowRight,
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
import { EnergyGauge } from '@/components/dashboard/energy-gauge'
import { CurrentBeams } from '@/components/motion/current-beams'
import { NumberTicker } from '@/components/motion/number-ticker'
import { Reveal } from '@/components/motion/reveal'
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

const ACTIVITY_TONES = {
  usage: 'bg-mint text-primary',
  bill: 'bg-sky text-foreground',
  solar: 'bg-lime text-forest',
  schedule: 'bg-surface text-foreground',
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

  const hasTodayBaseline = data.applianceCount > 0 && data.dailyAverageKwh > 0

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

      <section className="grain relative isolate overflow-hidden rounded-3xl bg-forest p-6 text-ivory shadow-[0_36px_80px_-40px_rgba(13,42,37,0.6)] sm:p-8">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <CurrentBeams variant="dark" className="opacity-75" />
          <div className="absolute inset-0 bg-gradient-to-br from-forest via-forest/80 to-forest-deep" />
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.08fr_auto_1fr] lg:items-center lg:gap-10">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-ivory/55 uppercase">
              Estimated monthly usage
            </p>
            <p className="tabular mt-3 font-display text-5xl leading-none font-semibold text-lime sm:text-6xl xl:text-[4.1rem]">
              <NumberTicker
                value={data.totalMonthlyKwh}
                decimals={data.totalMonthlyKwh < 100 ? 1 : 0}
                duration={1100}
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
            {data.applianceCount === 0 ? (
              <Link
                href="/app/appliances"
                className={buttonVariants({
                  size: 'lg',
                  className: 'mt-5 h-10 rounded-full bg-lime px-4 font-semibold text-forest hover:bg-lime/85',
                })}
              >
                Add your appliances
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            ) : (
              <Link
                href="/app/analytics"
                className="group mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-lime underline-offset-4 hover:underline"
              >
                See where the units go
                <ArrowRight
                  className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            )}
          </div>

          <EnergyGauge
            percent={todayProgress}
            caption="of daily estimate"
            detail={
              hasTodayBaseline
                ? `${formatNumber(data.todayLoggedKwh, 2)} of ${formatNumber(data.dailyAverageKwh, 2)} ${unitLabel} logged today`
                : data.applianceCount === 0
                  ? 'Add appliances to start tracking'
                  : 'Log usage to track today'
            }
            className="mx-auto lg:px-2"
          />

          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-ivory/10 pt-5 lg:border-t-0 lg:border-l lg:border-ivory/10 lg:pt-0 lg:pl-8">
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
                    <Link
                      href="/app/bill"
                      className="font-medium text-lime underline underline-offset-4"
                    >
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

      <div className="stagger-children grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Logged today"
          value={formatNumber(data.todayLoggedKwh, 2)}
          ticker={{ value: data.todayLoggedKwh, decimals: 2 }}
          unit={unitLabel}
          hint="From your usage log for today"
          icon={Plug}
          tone="mint"
        />
        <StatCard
          label="This month logged"
          value={formatNumber(data.thisMonthLoggedKwh, 1)}
          ticker={{ value: data.thisMonthLoggedKwh, decimals: 1 }}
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
          ticker={{ value: data.lastMonthLoggedKwh, decimals: 1 }}
          unit={unitLabel}
          hint="Hours logged × appliance wattage"
          icon={History}
        />
        <StatCard
          label="Active members"
          value={formatNumber(data.activeMemberCount, 0)}
          ticker={{ value: data.activeMemberCount, decimals: 0 }}
          hint="Sharing this household ledger"
          icon={Users}
          tone="lime"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Reveal className="h-full lg:col-span-2">
          <SectionCard
            title="Logged usage vs estimate"
            description="Actual hours you logged each month against what your appliance inventory predicts."
            className="h-full"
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
            <UsageTrendChart data={data.monthlyTrend} />
          </SectionCard>
        </Reveal>

        <Reveal delay={90} className="h-full">
          <SectionCard
            title="Next load shedding"
            description="Keep this updated so you can plan cooling and cooking around outages."
            className="h-full"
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
                        ? 'inline-flex items-center gap-1.5 rounded-full bg-lime px-2.5 py-1 text-[11px] font-semibold text-forest'
                        : 'inline-flex items-center gap-1.5 rounded-full bg-mint px-2.5 py-1 text-[11px] font-semibold text-foreground'
                    }
                  >
                    {outageActive ? (
                      <span className="relative flex size-1.5">
                        <span className="pulse-ring absolute inline-flex size-full rounded-full bg-current opacity-60" />
                        <span className="relative inline-flex size-1.5 rounded-full bg-current" />
                      </span>
                    ) : null}
                    {outageActive ? 'Happening now' : 'Upcoming'}
                  </span>
                  <p className="mt-2.5 font-display text-lg font-semibold text-foreground">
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
                    <dd className="text-foreground">
                      {outageActive
                        ? 'Today'
                        : outageToday
                          ? 'Today'
                          : formatDate(nextOutage.startsAt)}
                    </dd>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Clock className="size-4 text-primary" aria-hidden="true" />
                    <dt className="sr-only">Time</dt>
                    <dd className="tabular text-foreground">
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
        </Reveal>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Reveal className="h-full lg:col-span-2">
          <SectionCard
            title="Biggest loads"
            description="Estimated monthly consumption by appliance."
            className="h-full"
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
                        <span className="font-medium text-foreground">{appliance.name}</span>
                      </span>
                      <span className="tabular text-sm text-foreground">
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
        </Reveal>

        <div className="flex flex-col gap-5">
          <Reveal delay={80}>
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
                  <p className="tabular font-display text-2xl font-semibold text-foreground">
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
          </Reveal>

          <Reveal delay={140}>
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
                    <dd className="tabular mt-0.5 font-display text-lg font-semibold text-foreground">
                      {formatNumber(data.latestSolar.systemKw, 1)} kW
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-subtle">Payback</dt>
                    <dd className="tabular mt-0.5 font-display text-lg font-semibold text-foreground">
                      {data.latestSolar.paybackYears !== null
                        ? `${formatNumber(data.latestSolar.paybackYears, 1)} yrs`
                        : '—'}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-xs text-subtle">Estimated annual bill offset</dt>
                    <dd className="tabular mt-0.5 text-sm font-medium text-foreground">
                      {formatPkr(data.latestSolar.annualSavings)}
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="text-sm leading-relaxed text-subtle">
                  Curious what rooftop solar would pay back? Size a system from your monthly
                  units.
                </p>
              )}
            </SectionCard>
          </Reveal>
        </div>
      </div>

      <Reveal>
        <SectionCard
          title="Recent activity"
          description="The latest usage logs, estimates and schedule changes in this household."
        >
          {data.recentActivity.length > 0 ? (
            <ul className="divide-y divide-border/70">
              {data.recentActivity.map((item) => {
                const Icon = ACTIVITY_ICONS[item.kind]
                return (
                  <li
                    key={item.id}
                    className="-mx-2 flex items-center gap-3.5 rounded-xl px-2 py-3 transition-colors duration-200 first:pt-1 last:pb-1 hover:bg-surface/60"
                  >
                    <span
                      className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${ACTIVITY_TONES[item.kind]}`}
                    >
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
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
      </Reveal>
    </div>
  )
}
