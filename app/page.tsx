"use client"

import Link from "next/link"
import { useMemo } from "react"
import { ArrowRight } from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { PageHeader } from "@/components/app-shell"
import { AddTransactionButton } from "@/components/add-transaction-button"
import { StatCards } from "@/components/dashboard/stat-cards"
import { SpendingDonut } from "@/components/dashboard/spending-donut"
import { TrendChart } from "@/components/dashboard/trend-chart"
import { TransactionList } from "@/components/transaction-list"
import { useStore, currentMonthKey } from "@/lib/store"
import { filterByMonth, sumByType } from "@/lib/selectors"

export default function DashboardPage() {
  const { data, loaded } = useStore()
  const monthKey = currentMonthKey()

  const monthTx = useMemo(
    () => filterByMonth(data.transactions, monthKey),
    [data.transactions, monthKey],
  )
  const income = useMemo(() => sumByType(monthTx, "income"), [monthTx])
  const expense = useMemo(() => sumByType(monthTx, "expense"), [monthTx])
  const recent = useMemo(
    () =>
      [...data.transactions]
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, 6),
    [data.transactions],
  )

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <PageHeader
        title="Tổng quan"
        description="Tình hình tài chính của bạn trong tháng này"
        action={<AddTransactionButton />}
      />

      {loaded && <StatCards income={income} expense={expense} />}

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <TrendChart transactions={data.transactions} />
        </div>
        <div className="lg:col-span-2">
          <SpendingDonut transactions={monthTx} />
        </div>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Giao dịch gần đây</CardTitle>
          <Link
            href="/transactions"
            className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Xem tất cả
            <ArrowRight className="size-4" />
          </Link>
        </CardHeader>
        <CardContent>
          <TransactionList transactions={recent} />
        </CardContent>
      </Card>
    </div>
  )
}
