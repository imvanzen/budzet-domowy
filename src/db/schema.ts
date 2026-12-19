import {
  pgTable,
  text,
  numeric,
  timestamp,
  uuid,
  date,
  primaryKey,
  unique,
  index,
  check,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

export const transactionType = {
  INCOME: "INCOME",
  EXPENSE: "EXPENSE",
} as const;

export type TransactionType = (typeof transactionType)[keyof typeof transactionType];

export const currency = {
  PLN: "PLN",
  EUR: "EUR",
  USD: "USD",
} as const;

export type Currency = (typeof currency)[keyof typeof currency];

// Kwoty przechowywane dokładnie (NUMERIC), w kodzie jako liczby
const money = (name: string) => numeric(name, { precision: 12, scale: 2, mode: "number" });

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

// ============ TABELE ============

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamps.createdAt,
});

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    ...timestamps,
  },
  (t) => [unique().on(t.userId, t.name)],
);

export const transactions = pgTable(
  "transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    amount: money("amount").notNull(), // zawsze > 0, znak wynika z typu
    type: text("type", { enum: ["INCOME", "EXPENSE"] }).notNull(),
    date: timestamp("date", { withTimezone: true }).notNull(), // data przyszła = transakcja zaplanowana
    description: text("description"),
    ...timestamps,
  },
  (t) => [
    index("transactions_user_date_idx").on(t.userId, t.date),
    check("transactions_amount_positive", sql`${t.amount} > 0`),
  ],
);

export const budgets = pgTable(
  "budgets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    month: date("month", { mode: "string" }).notNull(), // pierwszy dzień miesiąca, RRRR-MM-01
    plannedAmount: money("planned_amount").notNull(),
    ...timestamps,
  },
  (t) => [check("budgets_planned_positive", sql`${t.plannedAmount} > 0`)],
);

export const settings = pgTable("settings", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  currency: text("currency", { enum: ["PLN", "EUR", "USD"] })
    .notNull()
    .default("PLN"),
});

// ============ TABELE ASOCJACYJNE ============

export const transactionCategories = pgTable(
  "transaction_categories",
  {
    transactionId: uuid("transaction_id")
      .notNull()
      .references(() => transactions.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.transactionId, t.categoryId] })],
);

export const budgetCategories = pgTable(
  "budget_categories",
  {
    budgetId: uuid("budget_id")
      .notNull()
      .references(() => budgets.id, { onDelete: "cascade" }),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.budgetId, t.categoryId] })],
);

// ============ RELACJE ============

export const categoriesRelations = relations(categories, ({ many }) => ({
  transactionCategories: many(transactionCategories),
  budgetCategories: many(budgetCategories),
}));

export const transactionsRelations = relations(transactions, ({ many }) => ({
  transactionCategories: many(transactionCategories),
}));

export const budgetsRelations = relations(budgets, ({ many }) => ({
  budgetCategories: many(budgetCategories),
}));

export const transactionCategoriesRelations = relations(transactionCategories, ({ one }) => ({
  transaction: one(transactions, {
    fields: [transactionCategories.transactionId],
    references: [transactions.id],
  }),
  category: one(categories, {
    fields: [transactionCategories.categoryId],
    references: [categories.id],
  }),
}));

export const budgetCategoriesRelations = relations(budgetCategories, ({ one }) => ({
  budget: one(budgets, { fields: [budgetCategories.budgetId], references: [budgets.id] }),
  category: one(categories, { fields: [budgetCategories.categoryId], references: [categories.id] }),
}));

// ============ TYPY ============

export type User = typeof users.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Transaction = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;
export type Budget = typeof budgets.$inferSelect;
export type Settings = typeof settings.$inferSelect;
