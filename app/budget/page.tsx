"use client"

import { useMemo, useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PageHeader } from "@/components/app-shell"
import { CategoryIcon } from "@/components/category-icon"
import { useStore, currentMonthKey } from "@/lib/store"
import { filterByMonth, expenseByCategory } from "@/lib/selectors"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

export default function BudgetPage() {
  const { data, getCategory, setBudget, deleteBudget } = useStore()
  const [open, setOpen] = useState(false)
  const [catId, setCatId] = useState("")
  const [limit, setLimit] = useState("")

  const monthKey = currentMonthKey()
  const spentMap = useMemo(
    () => expenseByCategory(filterByMonth(data.transactions, monthKey)),
    [data.transactions, monthKey],
  )

  const totalBudget = data.budgets.reduce((s, b) => s + b.limit, 0)
  const totalSpent = data.budgets.reduce(
    (s, b) => s + (spentMap[b.categoryId] ?? 0),
    0,
  )
  const totalPct = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0

  const availableCats = data.categories.filter(
    (c) => c.type === "expense" && !data.budgets.some((b) => b.categoryId === c.id),
  )

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    const n = Number(limit)
    if (!catId) return toast.error("Vui lòng chọn danh mục")
    if (!n || n <= 0) return toast.error("Vui lòng nhập hạn mức hợp lệ")
    setBudget(catId, n)
    toast.success("Đã lưu ngân sách")
    setOpen(false)
    setCatId("")
    setLimit("")
  }

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
      <PageHeader
        title="Ngân sách"
        description="Đặt hạn mức chi tiêu hàng tháng theo danh mục"
        action={
          <Button onClick={() => setOpen(true)} disabled={availableCats.length === 0}>
            <Plus className="size-4" />
            Thêm ngân sách
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Tổng ngân sách tháng này</CardTitle>
          <CardDescription>
            Đã chi {formatCurrency(totalSpent)} trên tổng {formatCurrency(totalBudget)}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Progress value={totalPct} className="h-3" />
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{Math.round(totalPct)}% đã dùng</span>
            <span
              className={cn(
                "font-medium tabular-nums",
                totalBudget - totalSpent < 0 ? "text-destructive" : "text-primary",
              )}
            >
              Còn lại {formatCurrency(Math.max(totalBudget - totalSpent, 0))}
            </span>
          </div>
        </CardContent>
      </Card>

      {data.budgets.length === 0 ? (
        <div className="flex h-40 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border text-sm text-muted-foreground">
          Chưa có ngân sách nào. Hãy thêm hạn mức cho danh mục đầu tiên.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {data.budgets.map((b) => {
            const cat = getCategory(b.categoryId)
            const spent = spentMap[b.categoryId] ?? 0
            const pct = b.limit > 0 ? (spent / b.limit) * 100 : 0
            const over = spent > b.limit
            return (
              <Card key={b.id} className="gap-3 p-4">
                <div className="flex items-center gap-3">
                  <span
                    className="flex size-9 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: `color-mix(in oklch, ${cat?.color ?? "var(--muted)"} 18%, transparent)`,
                    }}
                  >
                    <CategoryIcon name={cat?.icon ?? "Circle"} className="size-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{cat?.name ?? "Khác"}</p>
                    <p className="text-xs text-muted-foreground">
                      Hạn mức {formatCurrency(b.limit)}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Xóa ngân sách"
                    onClick={() => {
                      deleteBudget(b.id)
                      toast.success("Đã xóa ngân sách")
                    }}
                    className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <Progress
                  value={Math.min(pct, 100)}
                  className={cn("h-2.5", over && "[&>div]:bg-destructive")}
                />
                <div className="flex justify-between text-xs">
                  <span className={cn(over ? "text-destructive font-medium" : "text-muted-foreground")}>
                    Đã chi {formatCurrency(spent)}
                  </span>
                  <span
                    className={cn(
                      "font-medium tabular-nums",
                      over ? "text-destructive" : "text-primary",
                    )}
                  >
                    {over
                      ? `Vượt ${formatCurrency(spent - b.limit)}`
                      : `Còn ${formatCurrency(b.limit - spent)}`}
                  </span>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Thêm ngân sách</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <div className="grid gap-2">
              <Label htmlFor="budget-cat">Danh mục</Label>
              <Select value={catId} onValueChange={setCatId}>
                <SelectTrigger id="budget-cat" className="w-full">
                  <SelectValue placeholder="Chọn danh mục" />
                </SelectTrigger>
                <SelectContent>
                  {availableCats.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="budget-limit">Hạn mức hàng tháng (₫)</Label>
              <Input
                id="budget-limit"
                type="number"
                min={0}
                placeholder="0"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Hủy
              </Button>
              <Button type="submit">Lưu</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
