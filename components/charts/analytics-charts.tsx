'use client'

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

const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: '1px solid var(--border)',
  background: 'var(--card)',
  fontSize: 12,
  boxShadow: '0 8px 24px rgba(23, 63, 56, 0.12)',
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
  const peak = Math.max(
    estimatedDailyKwh,
    ...data.map((point) => point.loggedKwh),
    1,
  )
  const yMax = Math.ceil((peak * 1.2) / 4) * 4

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 12, right: 8, bottom: 0, left: -12 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
            interval="preserveStartEnd"
            minTickGap={28}
            dy={6}
          />
          <YAxis
            width={44}
            domain={[0, yMax]}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: 'var(--secondary)', opacity: 0.6 }}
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
              stroke="var(--forest)"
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
          <Bar dataKey="loggedKwh" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={14} />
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
  'var(--forest)',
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
  const slices = data.filter((item) => item.monthlyKwh > 0).slice(0, 6)
  if (slices.length === 0) return null

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative h-44 w-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="monthlyKwh"
              nameKey="name"
              innerRadius={58}
              outerRadius={82}
              paddingAngle={2}
              stroke="var(--card)"
              strokeWidth={2}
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
          <span className="tabular font-display text-xl font-semibold text-forest">
            {totalKwh.toLocaleString('en-US', { maximumFractionDigits: 0 })}
          </span>
          <span className="text-[11px] text-subtle">kWh / month</span>
        </div>
      </div>

      <ul className="w-full space-y-2.5 border-t border-border/70 pt-4">
        {slices.map((slice, index) => (
          <li key={slice.id} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: SLICE_COLORS[index % SLICE_COLORS.length] }}
              />
              <span className="truncate text-foreground">{slice.name}</span>
            </span>
            <span className="tabular shrink-0 text-xs text-subtle">
              {slice.monthlyKwh.toLocaleString('en-US', { maximumFractionDigits: 1 })} kWh
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
