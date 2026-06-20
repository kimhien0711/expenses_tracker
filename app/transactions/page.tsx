"use client"

import { useMemo, useState } from "react"
import { Search } from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PageHeader } from "@/components/app-shell"
import { AddTransactionButton } from "@/components/add-transaction-button"
import { TransactionList } from "@/components/transaction-list"
import { useStore } from "@/lib/store"
import { formatCurrency, monthKey } from "@/lib/format"

export default function TransactionsPage() {
  const { data } = useStore()
  const [search, setSearch] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [monthFilter, setMonthFilter] = useState("all")

  const months = useMemo(() => {
    const set = new Set(data.transactions.map((t) => monthKey(t.date)))
    return Array.from(set).sort().reverse()
  }, [data.transactions])

  const filtered = useMemo(() => {
    return [...data.transactions]
      .filter((t) => (typeFilter === "all" ? true : t.type === typeFilter))
      .filter((t) =>
        categoryFilter === "all" ? true : t.categoryId === categoryFilter,
      )
      .filter((t) => (monthFilter === "all" ? true : monthKey(t.date) === monthFilter))
      .filter((t) => {
        if (!search.trim()) return true
        const cat = data.categories.find((c) => c.id === t.categoryId)
        const haystack = `${t.note} ${cat?.name ?? ""}`.toLowerCase()
        return haystack.includes(search.toLowerCase())
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt)
  }, [data.transactions, data.categories, typeFilter, categoryFilter, monthFilter, search])

  const totalIncome = filtered
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0)
  const totalExpense = filtered
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0)

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <PageHeader
        title="Giao dịch"
        description="Quản lý toàn bộ khoản thu và chi của bạn"
        action={<AddTransactionButton />}
      />

      <Card>
        <CardContent className="flex flex-col gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Tìm theo ghi chú hoặc danh mục..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả loại</SelectItem>
                <SelectItem value="income">Thu nhập</SelectItem>
                <SelectItem value="expense">Chi tiêu</SelectItem>
              </SelectContent>
            </Select>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả danh mục</SelectItem>
                {data.categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={monthFilter} onValueChange={setMonthFilter}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tất cả tháng</SelectItem>
                {months.map((m) => {
                  const [y, mm] = m.split("-")
                  return (
                    <SelectItem key={m} value={m}>
                      Tháng {Number(mm)}/{y}
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card className="gap-1 p-4">
          <span className="text-xs text-muted-foreground">Tổng thu</span>
          <span className="text-lg font-semibold tabular-nums text-primary">
            +{formatCurrency(totalIncome)}
          </span>
        </Card>
        <Card className="gap-1 p-4">
          <span className="text-xs text-muted-foreground">Tổng chi</span>
          <span className="text-lg font-semibold tabular-nums text-destructive">
            -{formatCurrency(totalExpense)}
          </span>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {filtered.length} giao dịch
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TransactionList
            transactions={filtered}
            emptyLabel="Không có giao dịch phù hợp bộ lọc."
          />
        </CardContent>
      </Card>
    </div>
  )
}
