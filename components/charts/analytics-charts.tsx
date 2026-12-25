'use client'

import { useId } from 'react'
import { usePrefersReducedMotion } from '@/components/motion/use-prefers-reduced-motion'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AnimatedNumber } from '@/components/motion/animated-number'

const TOOLTIP_STYLE = {
  borderRadius: 14,
  border: '1px solid var(--border)',
  background: 'var(--card)',
  fontSize: 12,
  boxShadow: '0 14px 32px rgba(23, 63, 56, 0.14)',
}

export interface DailyPoint {
  label: string
  loggedKwh: number
}

export function DailyUsageChart({
  data,
  estimatedDailyKwh,
}: {
  data: DailyPoint[]
  estimatedDailyKwh: number
}) {
  const reduceMotion = usePrefersReducedMotion()
  const gradientId = `daily-bar-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const peak = Math.max(
    estimatedDailyKwh,
    ...data.map((point) => point.loggedKwh),
    1,
  )
  const yMax = Math.ceil((peak * 1.2) / 4) * 4

  return (
    <div className="h-64 w-full sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 16, right: 8, bottom: 0, left: -14 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--teal)" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.75} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
            interval="preserveStartEnd"
            minTickGap={28}
            tickMargin={8}
          />
          <YAxis
            width={44}
            domain={[0, yMax]}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: 'var(--secondary)', opacity: 0.55 }}
            contentStyle={TOOLTIP_STYLE}
            labelStyle={{ color: 'var(--foreground)', fontWeight: 600, marginBottom: 4 }}
            formatter={(value) => [
              `${Number(value).toLocaleString('en-US', { maximumFractionDigits: 2 })} kWh`,
              'Logged',
            ]}
          />
          {estimatedDailyKwh > 0 ? (
            <ReferenceLine
              y={estimatedDailyKwh}
              ifOverflow="extendDomain"
              stroke="var(--chart-2)"
              strokeDasharray="6 5"
              strokeWidth={1.5}
              label={{
                value: `Estimate ${estimatedDailyKwh} kWh/day`,
                position: 'insideTopLeft',
                fill: 'var(--subtle)',
                fontSize: 11,
              }}
            />
          ) : null}
          <Bar
            dataKey="loggedKwh"
            fill={`url(#${gradientId})`}
            radius={[6, 6, 2, 2]}
            maxBarSize={16}
            animationBegin={100}
            animationDuration={850}
            animationEasing="ease-out"
            isAnimationActive={!reduceMotion}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export interface CategorySlice {
  id: string
  name: string
  monthlyKwh: number
}

const SLICE_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-4)',
  'var(--chart-3)',
  'var(--chart-5)',
]

export function CategoryDonut({
  data,
  totalKwh,
}: {
  data: CategorySlice[]
  totalKwh: number
}) {
  const reduceMotion = usePrefersReducedMotion()
  const slices = data.filter((item) => item.monthlyKwh > 0).slice(0, 6)
  if (slices.length === 0) return null

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative h-48 w-48 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="monthlyKwh"
              nameKey="name"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={2}
              cornerRadius={4}
              stroke="var(--card)"
              strokeWidth={2}
              animationBegin={120}
              animationDuration={900}
              animationEasing="ease-out"
              isAnimationActive={!reduceMotion}
            >
              {slices.map((slice, index) => (
                <Cell key={slice.id} fill={SLICE_COLORS[index % SLICE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={TOOLTIP_STYLE}
              formatter={(value, name) => [
                `${Number(value).toLocaleString('en-US', { maximumFractionDigits: 1 })} kWh`,
                String(name),
              ]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="tabular font-display text-2xl font-semibold text-foreground">
            <AnimatedNumber value={totalKwh} duration={1100} />
          </span>
          <span className="text-[11px] text-subtle">kWh / month</span>
        </div>
      </div>

      <ul className="w-full space-y-2.5 border-t border-border/70 pt-4">
        {slices.map((slice, index) => {
          const share = totalKwh > 0 ? Math.round((slice.monthlyKwh / totalKwh) * 100) : 0
          return (
            <li key={slice.id} className="flex items-center justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ background: SLICE_COLORS[index % SLICE_COLORS.length] }}
                />
                <span className="truncate text-foreground">{slice.name}</span>
              </span>
              <span className="tabular flex shrink-0 items-center gap-2 text-xs text-subtle">
                {slice.monthlyKwh.toLocaleString('en-US', { maximumFractionDigits: 1 })} kWh
                <span className="w-9 text-right font-semibold text-foreground">{share}%</span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
