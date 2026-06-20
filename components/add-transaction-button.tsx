"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TransactionDialog } from "@/components/transaction-dialog"

export function AddTransactionButton({
  label = "Thêm giao dịch",
}: {
  label?: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="size-4" />
        {label}
      </Button>
      <TransactionDialog open={open} onOpenChange={setOpen} />
    </>
  )
}
