"use client"

import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { useStore, todayKey } from "@/lib/store"
import type { Transaction, TransactionType } from "@/lib/types"
import { toast } from "sonner"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  editing?: Transaction | null
}

export function TransactionDialog({ open, onOpenChange, editing }: Props) {
  const { data, addTransaction, updateTransaction } = useStore()
  const [type, setType] = useState<TransactionType>("expense")
  const [amount, setAmount] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [note, setNote] = useState("")
  const [date, setDate] = useState(todayKey())

  useEffect(() => {
    if (open) {
      if (editing) {
        setType(editing.type)
        setAmount(String(editing.amount))
        setCategoryId(editing.categoryId)
        setNote(editing.note)
        setDate(editing.date)
      } else {
        setType("expense")
        setAmount("")
        setCategoryId("")
        setNote("")
        setDate(todayKey())
      }
    }
  }, [open, editing])

  const categories = data.categories.filter((c) => c.type === type)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const numeric = Number(amount)
    if (!numeric || numeric <= 0) {
      toast.error("Vui lòng nhập số tiền hợp lệ")
      return
    }
    if (!categoryId) {
      toast.error("Vui lòng chọn danh mục")
      return
    }
    const payload = { amount: numeric, type, categoryId, note: note.trim(), date }
    if (editing) {
      updateTransaction(editing.id, payload)
      toast.success("Đã cập nhật giao dịch")
    } else {
      addTransaction(payload)
      toast.success("Đã thêm giao dịch")
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{editing ? "Sửa giao dịch" : "Thêm giao dịch"}</DialogTitle>
          <DialogDescription>
            Ghi lại khoản thu hoặc chi của bạn.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-2">
            {(["expense", "income"] as TransactionType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setType(t)
                  setCategoryId("")
                }}
                className={cn(
                  "rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                  type === t
                    ? t === "expense"
                      ? "border-destructive bg-destructive/10 text-destructive"
                      : "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:bg-secondary",
                )}
              >
                {t === "expense" ? "Chi tiêu" : "Thu nhập"}
              </button>
            ))}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="amount">Số tiền (₫)</Label>
            <Input
              id="amount"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              autoFocus
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="category">Danh mục</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger id="category" className="w-full">
                <SelectValue placeholder="Chọn danh mục" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="date">Ngày</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="note">Ghi chú</Label>
            <Input
              id="note"
              placeholder="Ví dụ: Cơm trưa"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <DialogFooter className="mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Hủy
            </Button>
            <Button type="submit">{editing ? "Lưu thay đổi" : "Thêm"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
