'use client'

import { useId } from 'react'
import { usePrefersReducedMotion } from '@/components/motion/use-prefers-reduced-motion'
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
  const reduceMotion = usePrefersReducedMotion()
  const gradientId = `trend-bar-${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  return (
    <div className="h-64 w-full sm:h-72">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 12, right: 8, bottom: 0, left: -14 }}>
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
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
            tickMargin={8}
          />
          <YAxis
            width={44}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
            tickFormatter={(value: number) => `${value}`}
          />
          <Tooltip
            cursor={{ fill: 'var(--secondary)', opacity: 0.55 }}
            contentStyle={{
              borderRadius: 14,
              border: '1px solid var(--border)',
              background: 'var(--card)',
              fontSize: 12,
              boxShadow: '0 14px 32px rgba(23, 63, 56, 0.14)',
            }}
            labelStyle={{ color: 'var(--foreground)', fontWeight: 600, marginBottom: 4 }}
            formatter={(value, name) => [
              `${Number(value).toLocaleString('en-US', { maximumFractionDigits: 1 })} kWh`,
              name === 'loggedKwh' ? 'Logged' : 'Estimated',
            ]}
          />
          <Bar
            dataKey="loggedKwh"
            fill={`url(#${gradientId})`}
            radius={[8, 8, 2, 2]}
            maxBarSize={34}
            animationBegin={120}
            animationDuration={900}
            animationEasing="ease-out"
            isAnimationActive={!reduceMotion}
          />
          <Line
            type="monotone"
            dataKey="estimatedKwh"
            stroke="var(--chart-2)"
            strokeWidth={2}
            strokeDasharray="6 5"
            dot={{ r: 2.5, fill: 'var(--background)', stroke: 'var(--chart-2)', strokeWidth: 1.5 }}
            activeDot={{ r: 4.5 }}
            animationBegin={200}
            animationDuration={1100}
            animationEasing="ease-out"
            isAnimationActive={!reduceMotion}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
