"use client";

import { useEffect, useMemo, useState } from "react";
import { loadCategories, saveCategories, createCategory, updateCategory } from "@/lib/storage";
import { defaultCategoryDefinitions, type CategoryDefinition } from "@/lib/types";

export function useCategories() {
  const [categories, setCategories] = useState<CategoryDefinition[]>(defaultCategoryDefinitions);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    queueMicrotask(() => {
      if (!isMounted) return;
      setCategories(loadCategories());
      setIsReady(true);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const categoryNames = useMemo(() => categories.map((category) => category.name), [categories]);

  function commitCategories(updater: (current: CategoryDefinition[]) => CategoryDefinition[]) {
    setCategories((current) => {
      const next = updater(current);
      saveCategories(next);
      return next;
    });
  }

  function addCategory(input: Omit<CategoryDefinition, "id" | "createdAt" | "updatedAt">) {
    commitCategories((current) => [...current, createCategory(input)]);
  }

  function editCategory(id: string, input: Pick<CategoryDefinition, "name" | "icon" | "color">) {
    commitCategories((current) =>
      current.map((category) => (category.id === id ? updateCategory(category, input) : category))
    );
  }

  function deleteCategory(id: string) {
    commitCategories((current) => current.filter((category) => category.id !== id));
  }

  function moveCategory(id: string, direction: -1 | 1) {
    commitCategories((current) => {
      const index = current.findIndex((category) => category.id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current;
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(nextIndex, 0, item);
      return next;
    });
  }

  return {
    categories,
    categoryNames,
    isReady,
    addCategory,
    editCategory,
    deleteCategory,
    moveCategory
  };
}
