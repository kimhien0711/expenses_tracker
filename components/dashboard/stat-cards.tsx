"use client"

import { ArrowDownLeft, ArrowUpRight, Wallet, PiggyBank } from "lucide-react"
import { Card } from "@/components/ui/card"
import { formatCurrency } from "@/lib/format"
import { cn } from "@/lib/utils"

interface Props {
  income: number
  expense: number
}

export function StatCards({ income, expense }: Props) {
  const balance = income - expense
  const savingRate = income > 0 ? Math.round((balance / income) * 100) : 0

  const items = [
    {
      label: "Số dư ròng",
      value: balance,
      icon: Wallet,
      tone: "text-foreground",
      iconBg: "bg-secondary text-foreground",
    },
    {
      label: "Thu nhập",
      value: income,
      icon: ArrowUpRight,
      tone: "text-primary",
      iconBg: "bg-primary/10 text-primary",
    },
    {
      label: "Chi tiêu",
      value: expense,
      icon: ArrowDownLeft,
      tone: "text-destructive",
      iconBg: "bg-destructive/10 text-destructive",
    },
    {
      label: "Tỷ lệ tiết kiệm",
      value: savingRate,
      icon: PiggyBank,
      isPercent: true,
      tone: savingRate >= 0 ? "text-primary" : "text-destructive",
      iconBg: "bg-accent text-accent-foreground",
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {items.map((item) => {
        const Icon = item.icon
        return (
          <Card key={item.label} className="gap-0 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground sm:text-sm">
                {item.label}
              </span>
              <span
                className={cn(
                  "flex size-8 items-center justify-center rounded-lg",
                  item.iconBg,
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
              </span>
            </div>
            <p className={cn("mt-3 text-lg font-semibold tabular-nums sm:text-2xl", item.tone)}>
              {item.isPercent ? `${item.value}%` : formatCurrency(item.value)}
            </p>
          </Card>
        )
      })}
    </div>
  )
}
