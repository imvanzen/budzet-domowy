"use client";

import { useState, useTransition } from "react";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { addCategory, editCategory } from "@/app/categories/actions";
import type { Category } from "@/db/schema";

interface CategoryFormProps {
  category?: Category;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function CategoryForm({ category, onSuccess, onCancel }: CategoryFormProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const isEditMode = !!category;

  const [name, setName] = useState(category?.name ?? "");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!name || name.trim().length === 0) {
      setError("Nazwa kategorii jest wymagana");
      return;
    }

    if (name.length > 100) {
      setError("Nazwa nie może przekraczać 100 znaków");
      return;
    }

    startTransition(async () => {
      const result = isEditMode
        ? await editCategory(category.id, { name: name.trim() })
        : await addCategory({ name: name.trim() });

      if (result.success) {
        setSuccess(true);
        if (!isEditMode) {
          setName("");
        }
        setTimeout(() => {
          setSuccess(false);
          onSuccess?.();
        }, 1500);
      } else {
        setError(result.error);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-2" noValidate>
      <div className="flex items-center gap-2">
        <Input
          size="sm"
          label="Nazwa"
          value={name}
          onValueChange={setName}
          placeholder="np. Jedzenie"
        />
        {isEditMode && onCancel && (
          <Button variant="light" onPress={onCancel}>
            Anuluj
          </Button>
        )}
        <Button type="submit" color="primary" isLoading={isPending} className="shrink-0">
          {isEditMode ? "Zapisz" : "Dodaj kategorię"}
        </Button>
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      {success && (
        <p className="text-sm text-success">
          {isEditMode ? "Kategoria została zaktualizowana!" : "Kategoria została dodana pomyślnie!"}
        </p>
      )}
    </form>
  );
}
