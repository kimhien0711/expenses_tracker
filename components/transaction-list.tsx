"use client"

import { useState } from "react"
import { Pencil, Trash2 } from "lucide-react"
import { CategoryIcon } from "@/components/category-icon"
import { TransactionDialog } from "@/components/transaction-dialog"
import { useStore } from "@/lib/store"
import { formatCurrency, formatDate } from "@/lib/format"
import type { Transaction } from "@/lib/types"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

export function TransactionList({
  transactions,
  emptyLabel = "Chưa có giao dịch nào.",
}: {
  transactions: Transaction[]
  emptyLabel?: string
}) {
  const { getCategory, deleteTransaction } = useStore()
  const [editing, setEditing] = useState<Transaction | null>(null)

  if (transactions.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
        {emptyLabel}
      </div>
    )
  }

  return (
    <>
      <ul className="flex flex-col divide-y divide-border">
        {transactions.map((t) => {
          const cat = getCategory(t.categoryId)
          const isIncome = t.type === "income"
          return (
            <li
              key={t.id}
              className="group flex items-center gap-3 py-3 first:pt-0 last:pb-0"
            >
              <span
                className="flex size-10 shrink-0 items-center justify-center rounded-full"
                style={{ backgroundColor: `color-mix(in oklch, ${cat?.color ?? "var(--muted)"} 18%, transparent)` }}
              >
                <CategoryIcon
                  name={cat?.icon ?? "Circle"}
                  className="size-5"
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {cat?.name ?? "Khác"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {t.note || formatDate(t.date)}
                  {t.note && <span className="mx-1">·</span>}
                  {t.note && formatDate(t.date)}
                </p>
              </div>
              <span
                className={cn(
                  "shrink-0 text-sm font-semibold tabular-nums",
                  isIncome ? "text-primary" : "text-foreground",
                )}
              >
                {isIncome ? "+" : "-"}
                {formatCurrency(t.amount)}
              </span>
              <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100 max-sm:opacity-100">
                <button
                  type="button"
                  aria-label="Sửa"
                  onClick={() => setEditing(t)}
                  className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Xóa"
                  onClick={() => {
                    deleteTransaction(t.id)
                    toast.success("Đã xóa giao dịch")
                  }}
                  className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </li>
          )
        })}
      </ul>
      <TransactionDialog
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        editing={editing}
      />
    </>
  )
}
