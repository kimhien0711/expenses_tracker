import type { Transaction } from "./types"
import { monthKey } from "./format"

export function filterByMonth(transactions: Transaction[], key: string): Transaction[] {
  return transactions.filter((t) => monthKey(t.date) === key)
}

export function sumByType(transactions: Transaction[], type: "income" | "expense"): number {
  return transactions
    .filter((t) => t.type === type)
    .reduce((acc, t) => acc + t.amount, 0)
}

export function expenseByCategory(
  transactions: Transaction[],
): Record<string, number> {
  const map: Record<string, number> = {}
  for (const t of transactions) {
    if (t.type === "expense") {
      map[t.categoryId] = (map[t.categoryId] ?? 0) + t.amount
    }
  }
  return map
}

export interface MonthlyPoint {
  key: string
  label: string
  income: number
  expense: number
}

export function monthlyTrend(
  transactions: Transaction[],
  monthsBack: number,
): MonthlyPoint[] {
  const now = new Date()
  const points: MonthlyPoint[] = []
  for (let i = monthsBack - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
    const label = `T${d.getMonth() + 1}`
    const monthTx = transactions.filter((t) => monthKey(t.date) === key)
    points.push({
      key,
      label,
      income: sumByType(monthTx, "income"),
      expense: sumByType(monthTx, "expense"),
    })
  }
  return points
}
