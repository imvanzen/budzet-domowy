// Dane demonstracyjne: konto demo@budzet.local / demo1234 z kategoriami, transakcjami i budżetami
import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import * as schema from "../src/db/schema";

const db = drizzle(process.env.DATABASE_URL!, { schema });
const { users, categories, transactions, transactionCategories, budgets, budgetCategories } =
  schema;

const EMAIL = "demo@budzet.local";
const CATEGORY_NAMES = [
  "Wynagrodzenie",
  "Mieszkanie",
  "Jedzenie",
  "Restauracje",
  "Transport",
  "Rozrywka",
];

// Dzień bieżącego miesiąca przesunięty o `monthOffset` miesięcy, godz. 12:00
function day(monthOffset: number, dayOfMonth: number): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + monthOffset, dayOfMonth, 12);
}

type Draft = [
  type: "INCOME" | "EXPENSE",
  amount: number,
  date: Date,
  description: string,
  cats: string[],
];

function monthTransactions(offset: number): Draft[] {
  return [
    ["INCOME", 6500, day(offset, 10), "Wynagrodzenie", ["Wynagrodzenie"]],
    ["EXPENSE", 2100, day(offset, 10), "Czynsz i media", ["Mieszkanie"]],
    ["EXPENSE", 312.45, day(offset, 5), "Zakupy tygodniowe", ["Jedzenie"]],
    ["EXPENSE", 287.9, day(offset, 12), "Zakupy tygodniowe", ["Jedzenie"]],
    ["EXPENSE", 145, day(offset, 14), "Kolacja", ["Jedzenie", "Restauracje"]],
    ["EXPENSE", 260, day(offset, 15), "Paliwo", ["Transport"]],
    ["EXPENSE", 89, day(offset, 8), "Kino", ["Rozrywka"]],
  ];
}

async function main() {
  await db.delete(users).where(eq(users.email, EMAIL));
  const [user] = await db
    .insert(users)
    .values({ email: EMAIL, passwordHash: await bcrypt.hash("demo1234", 10) })
    .returning();

  const cats = await db
    .insert(categories)
    .values(CATEGORY_NAMES.map((name) => ({ userId: user.id, name })))
    .returning();
  const id = (name: string) => cats.find((c) => c.name === name)!.id;

  const drafts: Draft[] = [
    ...monthTransactions(-2),
    ...monthTransactions(-1),
    ...monthTransactions(0),
    // Transakcje zaplanowane (data przyszła względem dnia uruchomienia)
    ["EXPENSE", 450, day(0, 28), "Zakupy świąteczne", ["Jedzenie"]],
    ["EXPENSE", 400, day(0, 22), "Przegląd samochodu", ["Transport"]],
    ["EXPENSE", 1180, day(1, 3), "Ubezpieczenie OC samochodu", ["Transport"]],
  ];

  for (const [type, amount, date, description, names] of drafts) {
    const [t] = await db
      .insert(transactions)
      .values({ userId: user.id, type, amount, date, description })
      .returning();
    await db
      .insert(transactionCategories)
      .values(names.map((n) => ({ transactionId: t.id, categoryId: id(n) })));
  }

  const month = day(0, 1).toLocaleDateString("sv-SE").slice(0, 7);
  for (const [name, plannedAmount, names] of [
    ["Jedzenie", 1500, ["Jedzenie", "Restauracje"]],
    ["Transport", 600, ["Transport"]],
    ["Rozrywka", 300, ["Rozrywka"]],
  ] as const) {
    const [b] = await db
      .insert(budgets)
      .values({ userId: user.id, name, month: `${month}-01`, plannedAmount })
      .returning();
    await db
      .insert(budgetCategories)
      .values(names.map((n) => ({ budgetId: b.id, categoryId: id(n) })));
  }

  console.log(`Utworzono konto ${EMAIL} (hasło: demo1234) i ${drafts.length} transakcji`);
  await db.$client.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
