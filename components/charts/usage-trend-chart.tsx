'use client'

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

export interface TrendPoint {
  label: string
  loggedKwh: number
  estimatedKwh: number
}

export function UsageTrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -12 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 4" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
            dy={6}
          />
          <YAxis
            width={44}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
            tickFormatter={(value: number) => `${value}`}
          />
          <Tooltip
            cursor={{ fill: 'var(--secondary)', opacity: 0.6 }}
            contentStyle={{
              borderRadius: 12,
              border: '1px solid var(--border)',
              background: 'var(--card)',
              fontSize: 12,
              boxShadow: '0 8px 24px rgba(23, 63, 56, 0.12)',
            }}
            labelStyle={{ color: 'var(--foreground)', fontWeight: 600, marginBottom: 4 }}
            formatter={(value, name) => [
              `${Number(value).toLocaleString('en-US', { maximumFractionDigits: 1 })} kWh`,
              name === 'loggedKwh' ? 'Logged' : 'Estimated',
            ]}
          />
          <Bar
            dataKey="loggedKwh"
            fill="var(--chart-1)"
            radius={[6, 6, 0, 0]}
            maxBarSize={34}
          />
          <Line
            type="monotone"
            dataKey="estimatedKwh"
            stroke="var(--forest)"
            strokeWidth={2}
            strokeDasharray="6 5"
            dot={{ r: 2.5, fill: 'var(--forest)', strokeWidth: 0 }}
            activeDot={{ r: 4 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
