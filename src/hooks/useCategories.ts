"use client";
import { useLocalData } from "@/hooks/useLocalData";
import { createCategory, updateCategory } from "@/lib/storage";
import {
  defaultCategoryDefinitions,
  type CategoryDefinition,
} from "@/lib/types";

export function useCategories() {
  const {
    value: categories,
    set,
    isReady,
  } = useLocalData("pocket-yen-categories", defaultCategoryDefinitions);
  return {
    categories,
    isReady,
    categoryNames: categories.map((item) => item.name),
    addCategory: (
      input: Omit<CategoryDefinition, "id" | "createdAt" | "updatedAt">,
    ) => set((current) => [...current, createCategory(input)]),
    editCategory: (
      id: string,
      input: Pick<CategoryDefinition, "name" | "icon" | "color">,
    ) =>
      set((current) =>
        current.map((item) =>
          item.id === id ? updateCategory(item, input) : item,
        ),
      ),
    deleteCategory: (id: string) =>
      set((current) => current.filter((item) => item.id !== id)),
    moveCategory: (id: string, direction: -1 | 1) =>
      set((current) => {
        const index = current.findIndex((item) => item.id === id);
        const target = index + direction;
        if (index < 0 || target < 0 || target >= current.length) return current;
        const next = [...current];
        [next[index], next[target]] = [next[target], next[index]];
        return next;
      }),
  };
}
