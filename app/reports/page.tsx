"use client"

import { useMemo, useState } from "react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts"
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
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { PageHeader } from "@/components/app-shell"
import { CategoryIcon } from "@/components/category-icon"
import { useStore, currentMonthKey } from "@/lib/store"
import {
  filterByMonth,
  sumByType,
  expenseByCategory,
  monthlyTrend,
} from "@/lib/selectors"
import { formatCurrency, formatCompact } from "@/lib/format"

const trendConfig: ChartConfig = {
  income: { label: "Thu nhập", color: "var(--chart-1)" },
  expense: { label: "Chi tiêu", color: "var(--chart-3)" },
}

export default function ReportsPage() {
  const { data, getCategory } = useStore()
  const [range, setRange] = useState("6")
  const monthsBack = Number(range)

  const trend = useMemo(
    () => monthlyTrend(data.transactions, monthsBack),
    [data.transactions, monthsBack],
  )

  const rangeTx = useMemo(() => {
    const keys = new Set(trend.map((p) => p.key))
    return data.transactions.filter((t) => keys.has(t.date.slice(0, 7)))
  }, [data.transactions, trend])

  const totalIncome = sumByType(rangeTx, "income")
  const totalExpense = sumByType(rangeTx, "expense")
  const avgExpense = monthsBack > 0 ? totalExpense / monthsBack : 0

  const categoryRows = useMemo(() => {
    const map = expenseByCategory(rangeTx)
    const rows = Object.entries(map)
      .map(([id, amount]) => ({
        id,
        name: getCategory(id)?.name ?? "Khác",
        icon: getCategory(id)?.icon ?? "Circle",
        color: getCategory(id)?.color ?? "var(--chart-1)",
        amount,
      }))
      .sort((a, b) => b.amount - a.amount)
    const total = rows.reduce((s, r) => s + r.amount, 0)
    return rows.map((r) => ({ ...r, pct: total > 0 ? (r.amount / total) * 100 : 0 }))
  }, [rangeTx, getCategory])

  const thisMonth = filterByMonth(data.transactions, currentMonthKey())
  const topCategory = categoryRows[0]

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <PageHeader
        title="Báo cáo"
        description="Phân tích thói quen chi tiêu của bạn theo thời gian"
        action={
          <Tabs value={range} onValueChange={setRange}>
            <TabsList>
              <TabsTrigger value="3">3 tháng</TabsTrigger>
              <TabsTrigger value="6">6 tháng</TabsTrigger>
              <TabsTrigger value="12">12 tháng</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="gap-1 p-4">
          <span className="text-xs text-muted-foreground">Tổng thu</span>
          <span className="text-base font-semibold tabular-nums text-primary sm:text-xl">
            {formatCurrency(totalIncome)}
          </span>
        </Card>
        <Card className="gap-1 p-4">
          <span className="text-xs text-muted-foreground">Tổng chi</span>
          <span className="text-base font-semibold tabular-nums text-destructive sm:text-xl">
            {formatCurrency(totalExpense)}
          </span>
        </Card>
        <Card className="gap-1 p-4">
          <span className="text-xs text-muted-foreground">Chi TB / tháng</span>
          <span className="text-base font-semibold tabular-nums sm:text-xl">
            {formatCurrency(Math.round(avgExpense))}
          </span>
        </Card>
        <Card className="gap-1 p-4">
          <span className="text-xs text-muted-foreground">Chi nhiều nhất</span>
          <span className="text-base font-semibold sm:text-xl">
            {topCategory?.name ?? "—"}
          </span>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Diễn biến thu chi</CardTitle>
          <CardDescription>So sánh thu nhập và chi tiêu qua các tháng</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={trendConfig} className="h-[300px] w-full">
            <AreaChart data={trend} margin={{ left: 4, right: 4, top: 8 }}>
              <defs>
                <linearGradient id="fillIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-income)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--color-income)" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="fillExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-expense)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--color-expense)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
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
                          {trendConfig[name as keyof typeof trendConfig]?.label}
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
              <Area
                dataKey="income"
                type="monotone"
                fill="url(#fillIncome)"
                stroke="var(--color-income)"
                strokeWidth={2}
              />
              <Area
                dataKey="expense"
                type="monotone"
                fill="url(#fillExpense)"
                stroke="var(--color-expense)"
                strokeWidth={2}
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Chi tiêu theo danh mục</CardTitle>
          <CardDescription>Xếp hạng danh mục trong {monthsBack} tháng qua</CardDescription>
        </CardHeader>
        <CardContent>
          {categoryRows.length === 0 ? (
            <div className="flex h-24 items-center justify-center text-sm text-muted-foreground">
              Chưa có dữ liệu chi tiêu.
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {categoryRows.map((row) => (
                <li key={row.id} className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 text-sm">
                    <span
                      className="flex size-7 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: `color-mix(in oklch, ${row.color} 18%, transparent)`,
                      }}
                    >
                      <CategoryIcon name={row.icon} className="size-4" />
                    </span>
                    <span className="flex-1 font-medium">{row.name}</span>
                    <span className="tabular-nums text-muted-foreground">
                      {Math.round(row.pct)}%
                    </span>
                    <span className="w-28 text-right font-medium tabular-nums">
                      {formatCurrency(row.amount)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${row.pct}%`, backgroundColor: row.color }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
