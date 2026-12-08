export type Category = string;

export type CategoryIconName =
  | "Utensils"
  | "ShoppingBag"
  | "Home"
  | "Car"
  | "Fuel"
  | "Route"
  | "CircleParking"
  | "Cross"
  | "ShoppingCart"
  | "Receipt"
  | "GraduationCap"
  | "MoreHorizontal";

export type CategoryGroup = "rent" | "car" | "food" | "convenience" | "other";

export type CategoryDefinition = {
  id: string;
  name: string;
  icon: CategoryIconName;
  color: string;
  group?: CategoryGroup;
  createdAt: string;
  updatedAt: string;
};

const defaultCreatedAt = "2026-06-10T00:00:00.000Z";

export const warmCategoryColors = [
  "#d97706",
  "#f59e0b",
  "#b45309",
  "#ea580c",
  "#c2410c",
  "#92400e",
  "#a16207",
  "#9a3412",
  "#78350f",
  "#8f4a2f",
] as const;

export const defaultCategoryDefinitions: CategoryDefinition[] = [
  {
    id: "food",
    name: "Food",
    icon: "Utensils",
    color: "#d97706",
    group: "food",
    createdAt: defaultCreatedAt,
    updatedAt: defaultCreatedAt,
  },
  {
    id: "convenience-store",
    name: "Convenience Store",
    icon: "ShoppingBag",
    color: "#f59e0b",
    group: "convenience",
    createdAt: defaultCreatedAt,
    updatedAt: defaultCreatedAt,
  },
  {
    id: "rent",
    name: "Rent",
    icon: "Home",
    color: "#92400e",
    group: "rent",
    createdAt: defaultCreatedAt,
    updatedAt: defaultCreatedAt,
  },
  {
    id: "car",
    name: "Car",
    icon: "Car",
    color: "#b45309",
    group: "car",
    createdAt: defaultCreatedAt,
    updatedAt: defaultCreatedAt,
  },
  {
    id: "gas",
    name: "Gas",
    icon: "Fuel",
    color: "#ea580c",
    group: "car",
    createdAt: defaultCreatedAt,
    updatedAt: defaultCreatedAt,
  },
  {
    id: "highway",
    name: "Highway",
    icon: "Route",
    color: "#c2410c",
    group: "car",
    createdAt: defaultCreatedAt,
    updatedAt: defaultCreatedAt,
  },
  {
    id: "parking",
    name: "Parking",
    icon: "CircleParking",
    color: "#a16207",
    group: "car",
    createdAt: defaultCreatedAt,
    updatedAt: defaultCreatedAt,
  },
  {
    id: "medical",
    name: "Medical",
    icon: "Cross",
    color: "#9a3412",
    createdAt: defaultCreatedAt,
    updatedAt: defaultCreatedAt,
  },
  {
    id: "shopping",
    name: "Shopping",
    icon: "ShoppingCart",
    color: "#d97706",
    createdAt: defaultCreatedAt,
    updatedAt: defaultCreatedAt,
  },
  {
    id: "utilities",
    name: "Utilities",
    icon: "Receipt",
    color: "#78350f",
    createdAt: defaultCreatedAt,
    updatedAt: defaultCreatedAt,
  },
  {
    id: "school",
    name: "School",
    icon: "GraduationCap",
    color: "#8f4a2f",
    createdAt: defaultCreatedAt,
    updatedAt: defaultCreatedAt,
  },
  {
    id: "other",
    name: "Other",
    icon: "MoreHorizontal",
    color: "#7c2d12",
    group: "other",
    createdAt: defaultCreatedAt,
    updatedAt: defaultCreatedAt,
  },
];

export const categoryLabels: Record<string, string> = {
  Food: "餐饮",
  "Convenience Store": "便利店",
  Rent: "房租",
  Car: "汽车",
  Gas: "加油",
  Highway: "高速费",
  Parking: "停车费",
  Medical: "医疗",
  Shopping: "购物",
  Utilities: "水电煤网",
  School: "学校",
  Other: "其他",
};

export function getCategoryLabel(category: string) {
  return categoryLabels[category] ?? category;
}

export const paymentMethods = [
  "Cash",
  "Credit Card",
  "Debit Card",
  "IC Card",
  "QR Payment",
  "Bank Transfer",
  "Other",
] as const;

export type PaymentMethod = string;

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  Cash: "现金",
  "Credit Card": "信用卡",
  "Debit Card": "借记卡",
  "IC Card": "交通 IC 卡",
  "QR Payment": "二维码支付",
  "Bank Transfer": "银行转账",
  Other: "其他",
};

export type Expense = {
  id: string;
  date: string;
  amount: number;
  currency?: string;
  recurringId?: string;
  recurringMonth?: string;
  category: Category;
  memo: string;
  paymentMethod?: PaymentMethod | "";
  createdAt: string;
  updatedAt: string;
};

export type ExpenseInput = {
  date: string;
  amount: number;
  currency?: string;
  category: Category;
  memo: string;
  paymentMethod?: PaymentMethod | "";
};

export type DashboardStats = {
  monthlyTotal: number;
  dailyAverage: number;
  totalExcludingRent: number;
  categoryTotals: Record<string, number>;
  carRelatedTotal: number;
  biggestExpenseDay: {
    date: string;
    total: number;
  } | null;
};

export type RecurringExpense = {
  id: string;
  name: string;
  amount: number;
  currency?: string;
  category: Category;
  memo: string;
  frequency: "monthly";
  dayOfMonth: number;
  startMonth: string;
  active: boolean;
  generatedMonths: string[];
  createdAt: string;
  updatedAt: string;
};

export type RecurringExpenseInput = {
  name: string;
  amount: number;
  currency?: string;
  category: Category;
  memo: string;
  dayOfMonth: number;
  startMonth: string;
  active: boolean;
};
