"use server";

import { createCategory, updateCategory, deleteCategory } from "@/services/categories";
import { requireUserId } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/types/actions";

function validateName(name: string | undefined): string | null {
  if (!name || name.trim().length === 0) return "Nazwa kategorii jest wymagana";
  if (name.length > 100) return "Nazwa nie może przekraczać 100 znaków";
  return null;
}

// Kod 23505 to naruszenie ograniczenia unikalności w PostgreSQL
const isUniqueViolation = (e: unknown) =>
  (e as { code?: string; cause?: { code?: string } })?.code === "23505" ||
  (e as { cause?: { code?: string } })?.cause?.code === "23505";

function revalidateAll() {
  revalidatePath("/categories");
  revalidatePath("/transactions");
  revalidatePath("/budgets");
  revalidatePath("/");
}

export async function addCategory(input: { name: string }): Promise<ActionResult<{ id: string }>> {
  const userId = await requireUserId();
  const error = validateName(input.name);
  if (error) return { success: false, error };
  try {
    const category = await createCategory(userId, input.name);
    revalidateAll();
    return { success: true, data: { id: category.id } };
  } catch (e) {
    if (isUniqueViolation(e))
      return { success: false, error: "Kategoria o tej nazwie już istnieje" };
    console.error("Error creating category:", e);
    return { success: false, error: "Wystąpił błąd podczas dodawania kategorii" };
  }
}

export async function editCategory(id: string, input: { name: string }): Promise<ActionResult> {
  const userId = await requireUserId();
  const error = validateName(input.name);
  if (error) return { success: false, error };
  try {
    await updateCategory(userId, id, input.name);
    revalidateAll();
    return { success: true };
  } catch (e) {
    if (isUniqueViolation(e))
      return { success: false, error: "Kategoria o tej nazwie już istnieje" };
    console.error("Error updating category:", e);
    return { success: false, error: "Wystąpił błąd podczas edycji kategorii" };
  }
}

export async function removeCategory(id: string): Promise<ActionResult> {
  const userId = await requireUserId();
  try {
    await deleteCategory(userId, id);
    revalidateAll();
    return { success: true };
  } catch (e) {
    console.error("Error deleting category:", e);
    return { success: false, error: "Wystąpił błąd podczas usuwania kategorii" };
  }
}
