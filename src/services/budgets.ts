import db from "@/db";
import { budgets, budgetCategories } from "@/db/schema";
import { and, eq, sql } from "drizzle-orm";
import { budgetUsage, endOfDay, type BudgetUsage } from "@/lib/planning";
import type { CategoryRef } from "@/services/transactions";

export const APP_TIMEZONE = process.env.APP_TIMEZONE ?? "Europe/Warsaw";

export type BudgetWithUsage = BudgetUsage & {
  id: string;
  name: string;
  month: string; // RRRR-MM-01
  plannedAmount: number;
  spent: number;
  scheduled: number;
  categories: CategoryRef[];
};

export type BudgetInput = {
  name: string;
  month: string; // RRRR-MM
  plannedAmount: number;
  categoryIds: string[];
};

type BudgetRow = {
  id: string;
  name: string;
  month: string;
  planned_amount: string;
  spent: string;
  scheduled: string;
  categories: CategoryRef[];
};

// Wykorzystanie budżetów: wydatki z kategorii budżetu w jego miesiącu, osobno zrealizowane
// i zaplanowane; transakcja z kilkoma kategoriami budżetu liczona jest jeden raz (DISTINCT)
export async function getBudgets(
  userId: string,
  now: Date = new Date(),
): Promise<BudgetWithUsage[]> {
  const endOfToday = endOfDay(now).toISOString();
  const result = await db.execute<BudgetRow>(sql`
    SELECT b.id, b.name, to_char(b.month, 'YYYY-MM-DD') AS month, b.planned_amount,
           (SELECT COALESCE(json_agg(json_build_object('id', c.id, 'name', c.name) ORDER BY c.name), '[]')
              FROM budget_categories bc JOIN categories c ON c.id = bc.category_id
             WHERE bc.budget_id = b.id) AS categories,
           COALESCE(SUM(t.amount) FILTER (WHERE t.date <= ${endOfToday}::timestamptz), 0) AS spent,
           COALESCE(SUM(t.amount) FILTER (WHERE t.date >  ${endOfToday}::timestamptz), 0) AS scheduled
      FROM budgets b
      LEFT JOIN LATERAL (
           SELECT DISTINCT t.id, t.amount, t.date
             FROM transactions t
             JOIN transaction_categories tc ON tc.transaction_id = t.id
             JOIN budget_categories bc ON bc.category_id = tc.category_id AND bc.budget_id = b.id
            WHERE t.user_id = b.user_id AND t.type = 'EXPENSE'
              AND date_trunc('month', t.date AT TIME ZONE ${APP_TIMEZONE})::date = b.month
      ) t ON true
     WHERE b.user_id = ${userId}
     GROUP BY b.id
     ORDER BY b.month DESC, b.name`);

  return result.rows.map((r) => {
    const plannedAmount = Number(r.planned_amount);
    const spent = Number(r.spent);
    const scheduled = Number(r.scheduled);
    return {
      id: r.id,
      name: r.name,
      month: r.month,
      plannedAmount,
      spent,
      scheduled,
      categories: r.categories,
      ...budgetUsage(plannedAmount, spent, scheduled),
    };
  });
}

export async function createBudget(userId: string, input: BudgetInput): Promise<string> {
  return db.transaction(async (tx) => {
    const [budget] = await tx
      .insert(budgets)
      .values({
        userId,
        name: input.name.trim(),
        month: `${input.month}-01`,
        plannedAmount: input.plannedAmount,
      })
      .returning({ id: budgets.id });
    await tx
      .insert(budgetCategories)
      .values(
        [...new Set(input.categoryIds)].map((categoryId) => ({ budgetId: budget.id, categoryId })),
      );
    return budget.id;
  });
}

export async function deleteBudget(userId: string, id: string): Promise<void> {
  await db.delete(budgets).where(and(eq(budgets.id, id), eq(budgets.userId, userId)));
}
