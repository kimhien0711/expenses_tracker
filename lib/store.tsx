"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import type { AppData, Budget, Category, Transaction } from "./types"
import { currentMonthKey, todayKey } from "./format"

const STORAGE_KEY = "chitieu-data-v1"

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "salary", name: "Lương", type: "income", icon: "Wallet", color: "var(--chart-1)" },
  { id: "bonus", name: "Thưởng", type: "income", icon: "Gift", color: "var(--chart-4)" },
  { id: "invest", name: "Đầu tư", type: "income", icon: "TrendingUp", color: "var(--chart-5)" },
  { id: "food", name: "Ăn uống", type: "expense", icon: "UtensilsCrossed", color: "var(--chart-3)" },
  { id: "transport", name: "Di chuyển", type: "expense", icon: "Car", color: "var(--chart-2)" },
  { id: "shopping", name: "Mua sắm", type: "expense", icon: "ShoppingBag", color: "var(--chart-4)" },
  { id: "bills", name: "Hóa đơn", type: "expense", icon: "ReceiptText", color: "var(--chart-5)" },
  { id: "home", name: "Nhà cửa", type: "expense", icon: "Home", color: "var(--chart-1)" },
  { id: "fun", name: "Giải trí", type: "expense", icon: "Gamepad2", color: "var(--chart-2)" },
  { id: "health", name: "Sức khỏe", type: "expense", icon: "HeartPulse", color: "var(--chart-3)" },
  { id: "other", name: "Khác", type: "expense", icon: "MoreHorizontal", color: "var(--chart-2)" },
]

function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}

function dateInMonth(offsetDays: number): string {
  const d = new Date()
  d.setDate(d.getDate() - offsetDays)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`
}

function seedData(): AppData {
  const tx = (
    amount: number,
    type: Transaction["type"],
    categoryId: string,
    note: string,
    offset: number,
  ): Transaction => ({
    id: uid(),
    amount,
    type,
    categoryId,
    note,
    date: dateInMonth(offset),
    createdAt: Date.now() - offset * 86400000,
  })

  return {
    categories: DEFAULT_CATEGORIES,
    transactions: [
      tx(18000000, "income", "salary", "Lương tháng này", 12),
      tx(2500000, "income", "bonus", "Thưởng dự án", 8),
      tx(120000, "expense", "food", "Cơm trưa văn phòng", 0),
      tx(65000, "expense", "transport", "Grab đi làm", 1),
      tx(1850000, "expense", "shopping", "Áo khoác mùa đông", 2),
      tx(450000, "expense", "bills", "Tiền điện", 3),
      tx(280000, "expense", "food", "Đi chợ cuối tuần", 4),
      tx(3500000, "expense", "home", "Tiền thuê nhà", 5),
      tx(199000, "expense", "fun", "Vé xem phim", 6),
      tx(520000, "expense", "health", "Khám sức khỏe", 7),
      tx(89000, "expense", "transport", "Đổ xăng", 9),
      tx(340000, "expense", "food", "Liên hoan bạn bè", 10),
    ],
    budgets: [
      { id: uid(), categoryId: "food", limit: 3000000 },
      { id: uid(), categoryId: "transport", limit: 1000000 },
      { id: uid(), categoryId: "shopping", limit: 2000000 },
      { id: uid(), categoryId: "fun", limit: 800000 },
      { id: uid(), categoryId: "bills", limit: 1500000 },
    ],
  }
}

interface StoreContextValue {
  data: AppData
  loaded: boolean
  addTransaction: (t: Omit<Transaction, "id" | "createdAt">) => void
  updateTransaction: (id: string, t: Omit<Transaction, "id" | "createdAt">) => void
  deleteTransaction: (id: string) => void
  setBudget: (categoryId: string, limit: number) => void
  deleteBudget: (id: string) => void
  resetData: () => void
  getCategory: (id: string) => Category | undefined
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>({
    transactions: [],
    budgets: [],
    categories: DEFAULT_CATEGORIES,
  })
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as AppData
        setData({
          categories: parsed.categories?.length ? parsed.categories : DEFAULT_CATEGORIES,
          transactions: parsed.transactions ?? [],
          budgets: parsed.budgets ?? [],
        })
      } else {
        const seeded = seedData()
        setData(seeded)
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
      }
    } catch {
      setData(seedData())
    }
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    }
  }, [data, loaded])

  const addTransaction = useCallback((t: Omit<Transaction, "id" | "createdAt">) => {
    setData((prev) => ({
      ...prev,
      transactions: [
        { ...t, id: uid(), createdAt: Date.now() },
        ...prev.transactions,
      ],
    }))
  }, [])

  const updateTransaction = useCallback(
    (id: string, t: Omit<Transaction, "id" | "createdAt">) => {
      setData((prev) => ({
        ...prev,
        transactions: prev.transactions.map((item) =>
          item.id === id ? { ...item, ...t } : item,
        ),
      }))
    },
    [],
  )

  const deleteTransaction = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((item) => item.id !== id),
    }))
  }, [])

  const setBudget = useCallback((categoryId: string, limit: number) => {
    setData((prev) => {
      const existing = prev.budgets.find((b) => b.categoryId === categoryId)
      if (existing) {
        return {
          ...prev,
          budgets: prev.budgets.map((b) =>
            b.categoryId === categoryId ? { ...b, limit } : b,
          ),
        }
      }
      return {
        ...prev,
        budgets: [...prev.budgets, { id: uid(), categoryId, limit }],
      }
    })
  }, [])

  const deleteBudget = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      budgets: prev.budgets.filter((b) => b.id !== id),
    }))
  }, [])

  const resetData = useCallback(() => {
    const seeded = seedData()
    setData(seeded)
  }, [])

  const getCategory = useCallback(
    (id: string) => data.categories.find((c) => c.id === id),
    [data.categories],
  )

  const value = useMemo<StoreContextValue>(
    () => ({
      data,
      loaded,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      setBudget,
      deleteBudget,
      resetData,
      getCategory,
    }),
    [
      data,
      loaded,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      setBudget,
      deleteBudget,
      resetData,
      getCategory,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error("useStore must be used within StoreProvider")
  return ctx
}

export { currentMonthKey, todayKey }
