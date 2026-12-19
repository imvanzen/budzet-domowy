"use client";

import { useState } from "react";
import { removeCategory } from "@/app/categories/actions";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { RowActions } from "@/components/shared/RowActions";
import type { Category } from "@/db/schema";

interface CategoryListProps {
  categories: Category[];
  onEdit?: (category: Category) => void;
}

export function CategoryList({ categories, onEdit }: CategoryListProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!deleteId) return;
    await removeCategory(deleteId);
    setDeleteId(null);
  };

  if (categories.length === 0) {
    return <p className="py-12 text-center text-sm text-default-400">Brak kategorii</p>;
  }

  return (
    <>
      <ul className="max-w-lg divide-y divide-divider">
        {categories.map((category) => (
          <li key={category.id} className="group flex items-center justify-between gap-4 py-2">
            <p>{category.name}</p>
            <RowActions
              onEdit={onEdit && (() => onEdit(category))}
              onDelete={() => setDeleteId(category.id)}
            />
          </li>
        ))}
      </ul>

      <ConfirmModal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Usuń kategorię"
        message="Czy na pewno chcesz usunąć tę kategorię? Transakcje z tą kategorią staną się bez kategorii."
        confirmText="Usuń"
        isDanger
      />
    </>
  );
}
