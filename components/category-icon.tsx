import {
  Wallet,
  Gift,
  TrendingUp,
  UtensilsCrossed,
  Car,
  ShoppingBag,
  ReceiptText,
  Home,
  Gamepad2,
  HeartPulse,
  MoreHorizontal,
  Circle,
  type LucideIcon,
} from "lucide-react"

const ICONS: Record<string, LucideIcon> = {
  Wallet,
  Gift,
  TrendingUp,
  UtensilsCrossed,
  Car,
  ShoppingBag,
  ReceiptText,
  Home,
  Gamepad2,
  HeartPulse,
  MoreHorizontal,
}

export function CategoryIcon({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  const Icon = ICONS[name] ?? Circle
  return <Icon className={className} aria-hidden="true" />
}
