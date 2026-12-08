import {
  Car,
  CircleParking,
  Cross,
  Fuel,
  GraduationCap,
  Home,
  MoreHorizontal,
  Receipt,
  Route,
  ShoppingBag,
  ShoppingCart,
  Utensils,
  type LucideIcon
} from "lucide-react";
import type { CategoryIconName } from "@/lib/types";

export const categoryIcons: Record<CategoryIconName, LucideIcon> = {
  Utensils,
  ShoppingBag,
  Home,
  Car,
  Fuel,
  Route,
  CircleParking,
  Cross,
  ShoppingCart,
  Receipt,
  GraduationCap,
  MoreHorizontal
};

export function CategoryIcon({ icon, size = 16 }: { icon: CategoryIconName; size?: number }) {
  const Icon = categoryIcons[icon] ?? MoreHorizontal;
  return <Icon size={size} className="shrink-0" aria-hidden="true" />;
}
