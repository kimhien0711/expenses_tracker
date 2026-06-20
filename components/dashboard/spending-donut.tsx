"use client"

import { useMemo } from "react"
import { Cell, Pie, PieChart } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { useStore } from "@/lib/store"
import { expenseByCategory } from "@/lib/selectors"
import { formatCurrency } from "@/lib/format"
import type { Transaction } from "@/lib/types"

export function SpendingDonut({ transactions }: { transactions: Transaction[] }) {
  const { getCategory } = useStore()

  const { chartData, total } = useMemo(() => {
    const byCat = expenseByCategory(transactions)
    const rows = Object.entries(byCat)
      .map(([categoryId, amount]) => {
        const cat = getCategory(categoryId)
        return {
          name: cat?.name ?? "Khác",
          value: amount,
          color: cat?.color ?? "var(--chart-1)",
        }
      })
      .sort((a, b) => b.value - a.value)
    return {
      chartData: rows,
      total: rows.reduce((acc, r) => acc + r.value, 0),
    }
  }, [transactions, getCategory])

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Chi tiêu theo danh mục</CardTitle>
        <CardDescription>Tỷ trọng các khoản chi trong tháng</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        {chartData.length === 0 ? (
          <div className="flex h-[260px] items-center justify-center text-sm text-muted-foreground">
            Chưa có khoản chi nào trong tháng này
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <ChartContainer
              config={{}}
              className="relative aspect-square h-[200px]"
            >
              <PieChart>
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      hideLabel
                      formatter={(value, name) => (
                        <div className="flex w-full items-center justify-between gap-3">
                          <span className="text-muted-foreground">{name}</span>
                          <span className="font-medium tabular-nums">
                            {formatCurrency(Number(value))}
                          </span>
                        </div>
                      )}
                    />
                  }
                />
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={2}
                  strokeWidth={2}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ChartContainer>
            <ul className="flex w-full flex-col gap-2">
              {chartData.slice(0, 6).map((row) => {
                const pct = total > 0 ? Math.round((row.value / total) * 100) : 0
                return (
                  <li key={row.name} className="flex items-center gap-2 text-sm">
                    <span
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: row.color }}
                    />
                    <span className="flex-1 truncate text-muted-foreground">
                      {row.name}
                    </span>
                    <span className="font-medium tabular-nums">{pct}%</span>
                  </li>
                )
              })}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
