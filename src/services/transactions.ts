import db from "@/db";
import { transactions, transactionCategories, categories } from "@/db/schema";
import { desc, eq, and, gte, lte, count, or, exists, sql } from "drizzle-orm";
import type { Transaction, TransactionType } from "@/db/schema";
import { isPlanned, summarize, type SummaryData } from "@/lib/planning";

export type { SummaryData };
export const DEFAULT_PAGE_SIZE = 10;

export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type CategoryRef = { id: string; name: string };

export type TransactionWithCategories = Transaction & {
  categories: CategoryRef[];
  planned: boolean;
};

export type TransactionInput = {
  amount: number;
  type: TransactionType;
  date: Date;
  description: string | null;
  categoryIds: string[];
};

export type TransactionFilters = {
  dateFrom?: Date;
  dateTo?: Date;
  type?: TransactionType;
  categoryId?: string;
  query?: string;
};

// Zapis transakcji i jej kategorii wykonywany jest w jednej transakcji bazodanowej
export async function createTransaction(
  userId: string,
  input: TransactionInput,
): Promise<Transaction> {
  return db.transaction(async (tx) => {
    const { categoryIds, ...values } = input;
    const [transaction] = await tx
      .insert(transactions)
      .values({ ...values, userId })
      .returning();
    const unique = [...new Set(categoryIds)];
    if (unique.length > 0) {
      await tx
        .insert(transactionCategories)
        .values(unique.map((categoryId) => ({ transactionId: transaction.id, categoryId })));
    }
    return transaction;
  });
}

export async function updateTransaction(
  userId: string,
  id: string,
  input: TransactionInput,
): Promise<void> {
  await db.transaction(async (tx) => {
    const { categoryIds, ...values } = input;
    const updated = await tx
      .update(transactions)
      .set({ ...values, updatedAt: new Date() })
      .where(and(eq(transactions.id, id), eq(transactions.userId, userId)))
      .returning({ id: transactions.id });
    if (updated.length === 0) return;
    await tx.delete(transactionCategories).where(eq(transactionCategories.transactionId, id));
    const unique = [...new Set(categoryIds)];
    if (unique.length > 0) {
      await tx
        .insert(transactionCategories)
        .values(unique.map((categoryId) => ({ transactionId: id, categoryId })));
    }
  });
}

export async function deleteTransaction(userId: string, id: string): Promise<void> {
  await db
    .delete(transactions)
    .where(and(eq(transactions.id, id), eq(transactions.userId, userId)));
}

const withCategories = {
  transactionCategories: { with: { category: { columns: { id: true, name: true } } } },
} as const;

type TransactionRow = Transaction & {
  transactionCategories: { category: CategoryRef }[];
};

function mapRow(row: TransactionRow, now = new Date()): TransactionWithCategories {
  const { transactionCategories: links, ...transaction } = row;
  return {
    ...transaction,
    categories: links.map((l) => l.category).sort((a, b) => a.name.localeCompare(b.name, "pl")),
    planned: isPlanned(transaction.date, now),
  };
}

export async function getTransaction(
  userId: string,
  id: string,
): Promise<TransactionWithCategories | undefined> {
  const row = await db.query.transactions.findFirst({
    where: and(eq(transactions.id, id), eq(transactions.userId, userId)),
    with: withCategories,
  });
  return row ? mapRow(row) : undefined;
}

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

// Kategorie transakcji spełniające dodatkowy warunek (podzapytanie EXISTS na tabeli asocjacyjnej)
function hasCategoryWhere(condition: ReturnType<typeof sql>) {
  return exists(
    db
      .select({ one: sql`1` })
      .from(transactionCategories)
      .innerJoin(categories, eq(categories.id, transactionCategories.categoryId))
      .where(and(eq(transactionCategories.transactionId, transactions.id), condition)),
  );
}

function buildConditions(userId: string, filters?: TransactionFilters) {
  const conditions = [eq(transactions.userId, userId)];

  if (filters?.dateFrom) conditions.push(gte(transactions.date, filters.dateFrom));
  if (filters?.dateTo) conditions.push(lte(transactions.date, filters.dateTo));
  if (filters?.type) conditions.push(eq(transactions.type, filters.type));
  if (filters?.categoryId) {
    conditions.push(hasCategoryWhere(sql`${categories.id} = ${filters.categoryId}`));
  }
  const trimmed = filters?.query?.trim();
  if (trimmed) {
    const pattern = `%${escapeLikePattern(trimmed)}%`;
    conditions.push(
      or(
        sql`${transactions.description} ilike ${pattern}`,
        hasCategoryWhere(sql`${categories.name} ilike ${pattern}`),
      )!,
    );
  }

  return and(...conditions);
}

export async function getTransactions(
  userId: string,
  filters?: TransactionFilters,
): Promise<TransactionWithCategories[]> {
  const rows = await db.query.transactions.findMany({
    where: buildConditions(userId, filters),
    orderBy: [desc(transactions.date), desc(transactions.createdAt)],
    with: withCategories,
  });
  const now = new Date();
  return rows.map((r) => mapRow(r, now));
}

export async function getPaginatedTransactions(
  userId: string,
  filters?: TransactionFilters,
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
): Promise<PaginatedResult<TransactionWithCategories>> {
  const where = buildConditions(userId, filters);
  const [{ total }] = await db.select({ total: count() }).from(transactions).where(where);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  const rows = await db.query.transactions.findMany({
    where,
    orderBy: [desc(transactions.date), desc(transactions.createdAt)],
    limit: pageSize,
    offset: (currentPage - 1) * pageSize,
    with: withCategories,
  });
  const now = new Date();

  return {
    items: rows.map((r) => mapRow(r, now)),
    total,
    page: currentPage,
    pageSize,
    totalPages,
  };
}

export async function getSummary(
  userId: string,
  filters?: TransactionFilters,
): Promise<SummaryData> {
  return summarize(await getTransactions(userId, filters));
}

export type CategoryExpense = {
  categoryId: string | null;
  categoryName: string;
  total: number;
};

// Wydatki zrealizowane według kategorii; wydatek z kilkoma kategoriami wliczany jest do każdej z nich
export async function getExpensesByCategory(
  userId: string,
  filters?: TransactionFilters,
): Promise<CategoryExpense[]> {
  const expenses = (await getTransactions(userId, filters)).filter(
    (t) => t.type === "EXPENSE" && !t.planned,
  );
  const grouped = new Map<string, CategoryExpense>();
  for (const t of expenses) {
    const refs = t.categories.length > 0 ? t.categories : [null];
    for (const c of refs) {
      const key = c?.id ?? "none";
      const entry = grouped.get(key) ?? {
        categoryId: c?.id ?? null,
        categoryName: c?.name ?? "Bez kategorii",
        total: 0,
      };
      entry.total += t.amount;
      grouped.set(key, entry);
    }
  }
  return [...grouped.values()];
}

export type MonthlyData = {
  month: string;
  income: number;
  expense: number;
};

export async function getMonthlyComparison(
  userId: string,
  filters?: TransactionFilters,
): Promise<MonthlyData[]> {
  const grouped = new Map<string, MonthlyData>();
  for (const t of await getTransactions(userId, filters)) {
    if (t.planned) continue;
    const d = new Date(t.date);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const entry = grouped.get(month) ?? { month, income: 0, expense: 0 };
    if (t.type === "INCOME") entry.income += t.amount;
    else entry.expense += t.amount;
    grouped.set(month, entry);
  }
  return [...grouped.values()].sort((a, b) => a.month.localeCompare(b.month));
}
