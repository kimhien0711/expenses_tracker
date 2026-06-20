export type TransactionType = "income" | "expense"

export interface Category {
  id: string
  name: string
  type: TransactionType
  icon: string // lucide icon name
  color: string // chart token, e.g. "var(--chart-1)"
}

export interface Transaction {
  id: string
  amount: number // positive number, always
  type: TransactionType
  categoryId: string
  note: string
  date: string // ISO date (yyyy-mm-dd)
  createdAt: number
}

export interface Budget {
  id: string
  categoryId: string
  limit: number // monthly limit in VND
}

export interface AppData {
  transactions: Transaction[]
  budgets: Budget[]
  categories: Category[]
}
