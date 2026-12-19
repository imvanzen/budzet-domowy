"use server";

import {
  createTransaction,
  updateTransaction,
  deleteTransaction,
  getPaginatedTransactions,
  DEFAULT_PAGE_SIZE,
  type PaginatedResult,
  type TransactionFilters,
  type TransactionInput,
  type TransactionWithCategories,
} from "@/services/transactions";
import { ownsCategories } from "@/services/categories";
import { requireUserId } from "@/lib/auth";
import { validateTransaction } from "@/lib/validation";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/types/actions";

function revalidateAll(id?: string) {
  revalidatePath("/transactions");
  if (id) revalidatePath(`/transactions/${id}/edit`);
  revalidatePath("/budgets");
  revalidatePath("/");
}

export async function addTransaction(
  input: TransactionInput,
): Promise<ActionResult<{ id: string }>> {
  const userId = await requireUserId();
  try {
    const error = validateTransaction(input);
    if (error) return { success: false, error };
    if (!(await ownsCategories(userId, input.categoryIds))) {
      return { success: false, error: "Nieznana kategoria" };
    }

    const transaction = await createTransaction(userId, input);
    revalidateAll(transaction.id);
    return { success: true, data: { id: transaction.id } };
  } catch (error) {
    console.error("Error creating transaction:", error);
    return { success: false, error: "Wystąpił błąd podczas dodawania transakcji" };
  }
}

export async function editTransaction(id: string, input: TransactionInput): Promise<ActionResult> {
  const userId = await requireUserId();
  try {
    const error = validateTransaction(input);
    if (error) return { success: false, error };
    if (!(await ownsCategories(userId, input.categoryIds))) {
      return { success: false, error: "Nieznana kategoria" };
    }

    await updateTransaction(userId, id, input);
    revalidateAll(id);
    return { success: true };
  } catch (error) {
    console.error("Error updating transaction:", error);
    return { success: false, error: "Wystąpił błąd podczas edycji transakcji" };
  }
}

export async function removeTransaction(id: string): Promise<ActionResult> {
  const userId = await requireUserId();
  try {
    await deleteTransaction(userId, id);
    revalidateAll(id);
    return { success: true };
  } catch (error) {
    console.error("Error deleting transaction:", error);
    return { success: false, error: "Wystąpił błąd podczas usuwania transakcji" };
  }
}

export async function getFilteredTransactions(
  filters?: TransactionFilters,
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
): Promise<PaginatedResult<TransactionWithCategories>> {
  const userId = await requireUserId();
  return getPaginatedTransactions(userId, filters, page, pageSize);
}
