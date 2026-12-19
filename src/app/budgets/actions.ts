"use server";

import { createBudget, deleteBudget, type BudgetInput } from "@/services/budgets";
import { ownsCategories } from "@/services/categories";
import { requireUserId } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/types/actions";

export async function addBudget(input: BudgetInput): Promise<ActionResult<{ id: string }>> {
  const userId = await requireUserId();
  if (!input.name?.trim()) return { success: false, error: "Nazwa budżetu jest wymagana" };
  if (!/^\d{4}-\d{2}$/.test(input.month ?? "")) return { success: false, error: "Wybierz miesiąc" };
  if (!(input.plannedAmount > 0))
    return { success: false, error: "Kwota planu musi być większa od 0" };
  if (!input.categoryIds?.length) {
    return { success: false, error: "Wybierz co najmniej jedną kategorię" };
  }
  try {
    if (!(await ownsCategories(userId, input.categoryIds))) {
      return { success: false, error: "Nieznana kategoria" };
    }
    const id = await createBudget(userId, input);
    revalidatePath("/budgets");
    return { success: true, data: { id } };
  } catch (error) {
    console.error("Error creating budget:", error);
    return { success: false, error: "Wystąpił błąd podczas dodawania budżetu" };
  }
}

export async function removeBudget(id: string): Promise<ActionResult> {
  const userId = await requireUserId();
  try {
    await deleteBudget(userId, id);
    revalidatePath("/budgets");
    return { success: true };
  } catch (error) {
    console.error("Error deleting budget:", error);
    return { success: false, error: "Wystąpił błąd podczas usuwania budżetu" };
  }
}
