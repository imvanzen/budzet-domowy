"use server";

import { getSummary, getExpensesByCategory, getMonthlyComparison } from "@/services/transactions";
import type {
  SummaryData,
  CategoryExpense,
  MonthlyData,
  TransactionFilters,
} from "@/services/transactions";
import { requireUserId } from "@/lib/auth";

export type DashboardData = {
  summary: SummaryData;
  expensesByCategory: CategoryExpense[];
  monthlyData: MonthlyData[];
};

export async function getDashboardData(filters?: TransactionFilters): Promise<DashboardData> {
  const userId = await requireUserId();
  const [summary, expensesByCategory, monthlyData] = await Promise.all([
    getSummary(userId, filters),
    getExpensesByCategory(userId, filters),
    getMonthlyComparison(userId, filters),
  ]);
  return { summary, expensesByCategory, monthlyData };
}
