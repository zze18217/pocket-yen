import {
  defaultCategoryDefinitions,
  getCategoryLabel,
  type CategoryDefinition,
  type CategoryIconName
} from "@/lib/types";

const fallbackCategory = defaultCategoryDefinitions.find((category) => category.name === "Other")!;

export function findCategory(categories: CategoryDefinition[], name: string) {
  return categories.find((category) => category.name === name);
}

export function getCategoryDisplay(categories: CategoryDefinition[], name: string) {
  return findCategory(categories, name)?.name ?? getCategoryLabel(name);
}

export function getCategoryIcon(categories: CategoryDefinition[], name: string): CategoryIconName {
  return findCategory(categories, name)?.icon ?? fallbackCategory.icon;
}

export function getCategoryColor(categories: CategoryDefinition[], name: string) {
  return findCategory(categories, name)?.color ?? fallbackCategory.color;
}

export function getOtherCategoryName(categories: CategoryDefinition[]) {
  return (
    categories.find((category) => category.group === "other")?.name ??
    categories.find((category) => category.name === "Other")?.name ??
    categories[0]?.name ??
    "Other"
  );
}
