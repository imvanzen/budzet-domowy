"use client";

import { useState } from "react";
import { Page } from "@/components/layout/Page";
import type { Category } from "@/db/schema";
import { CategoryForm } from "./CategoryForm";
import { CategoryList } from "./CategoryList";

export function CategoriesManager({ initialCategories }: { initialCategories: Category[] }) {
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  return (
    <Page title="Kategorie" meta={initialCategories.length}>
      <div className="space-y-8">
        <CategoryForm
          key={editingCategory?.id ?? "new"}
          category={editingCategory ?? undefined}
          onSuccess={() => setEditingCategory(null)}
          onCancel={() => setEditingCategory(null)}
        />
        <CategoryList
          categories={initialCategories}
          onEdit={(category) => {
            setEditingCategory(category);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </div>
    </Page>
  );
}
