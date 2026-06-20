"use client"

import { useMemo } from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { monthlyTrend } from "@/lib/selectors"
import { formatCompact, formatCurrency } from "@/lib/format"
import type { Transaction } from "@/lib/types"

const config: ChartConfig = {
  income: { label: "Thu nhập", color: "var(--chart-1)" },
  expense: { label: "Chi tiêu", color: "var(--chart-3)" },
}

export function TrendChart({
  transactions,
  monthsBack = 6,
}: {
  transactions: Transaction[]
  monthsBack?: number
}) {
  const data = useMemo(
    () => monthlyTrend(transactions, monthsBack),
    [transactions, monthsBack],
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Thu chi theo tháng</CardTitle>
        <CardDescription>{monthsBack} tháng gần nhất</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-[260px] w-full">
          <BarChart data={data} margin={{ left: 4, right: 4, top: 8 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={44}
              tickFormatter={(v) => formatCompact(Number(v))}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value, name) => (
                    <div className="flex w-full items-center justify-between gap-3">
                      <span className="text-muted-foreground">
                        {config[name as keyof typeof config]?.label}
                      </span>
                      <span className="font-medium tabular-nums">
                        {formatCurrency(Number(value))}
                      </span>
                    </div>
                  )}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="income" fill="var(--color-income)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" fill="var(--color-expense)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
