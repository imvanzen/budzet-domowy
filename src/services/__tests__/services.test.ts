// Testy integracyjne warstwy usług na bazie PostgreSQL w pamięci (PGlite)
import { describe, it, expect, beforeEach, vi } from "vitest";
import { resetTestDb, createTestUser } from "@/__tests__/db/test-db";

vi.mock("@/db", async () => ({ default: (await import("@/__tests__/db/test-db")).testDb }));

const { createCategory, getCategories, deleteCategory, ownsCategories } = await import(
  "@/services/categories"
);
const {
  createTransaction,
  updateTransaction,
  getTransactions,
  getTransaction,
  getPaginatedTransactions,
  getSummary,
  getExpensesByCategory,
  deleteTransaction,
} = await import("@/services/transactions");
const { createBudget, getBudgets, deleteBudget } = await import("@/services/budgets");
const { createUser, verifyUser } = await import("@/services/users");
const { getSettings, updateSettings } = await import("@/services/settings");

const NOW = new Date(2026, 11, 19, 10, 0); // 19 grudnia 2026
const day = (d: number, m = 11) => new Date(2026, m, d, 12);

let userId: string;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
  await resetTestDb();
  userId = (await createTestUser()).id;
});

describe("użytkownicy", () => {
  it("zapisuje skrót hasła i weryfikuje dane logowania bez względu na wielkość liter adresu", async () => {
    const user = await createUser("Ala@Example.pl", "tajnehaslo");
    expect(user.passwordHash).not.toBe("tajnehaslo");
    expect((await verifyUser("ala@example.pl", "tajnehaslo"))?.id).toBe(user.id);
    expect(await verifyUser("ala@example.pl", "zlehaslo")).toBeNull();
    expect(await verifyUser("brak@example.pl", "tajnehaslo")).toBeNull();
  });

  it("odrzuca drugie konto z tym samym adresem", async () => {
    await createUser("ala@example.pl", "tajnehaslo");
    await expect(createUser("ALA@example.pl", "innehaslo")).rejects.toThrow();
  });
});

describe("kategorie", () => {
  it("nazwa jest unikalna w obrębie użytkownika, ale nie między użytkownikami", async () => {
    const other = await createTestUser("ola@example.pl");
    await createCategory(userId, "Jedzenie");
    await expect(createCategory(userId, "Jedzenie")).rejects.toThrow();
    await expect(createCategory(other.id, "Jedzenie")).resolves.toBeDefined();
    expect((await getCategories(userId)).map((c) => c.name)).toEqual(["Jedzenie"]);
  });

  it("ownsCategories odrzuca kategorie innego użytkownika", async () => {
    const other = await createTestUser("ola@example.pl");
    const mine = await createCategory(userId, "A");
    const foreign = await createCategory(other.id, "B");
    expect(await ownsCategories(userId, [mine.id])).toBe(true);
    expect(await ownsCategories(userId, [mine.id, foreign.id])).toBe(false);
  });
});

describe("transakcje", () => {
  it("zapisuje kilka kategorii i oznacza transakcję z datą przyszłą jako zaplanowaną", async () => {
    const food = await createCategory(userId, "Jedzenie");
    const rest = await createCategory(userId, "Restauracje");
    await createTransaction(userId, {
      type: "EXPENSE",
      amount: 145,
      date: day(14),
      description: "Kolacja",
      categoryIds: [food.id, rest.id, food.id],
    });
    await createTransaction(userId, {
      type: "EXPENSE",
      amount: 450,
      date: day(23),
      description: "Zakupy świąteczne",
      categoryIds: [food.id],
    });

    const [planned, dinner] = await getTransactions(userId);
    expect(planned.planned).toBe(true);
    expect(dinner.planned).toBe(false);
    expect(dinner.categories.map((c) => c.name)).toEqual(["Jedzenie", "Restauracje"]);
  });

  it("edycja zastępuje kategorie, a usunięcie kategorii nie usuwa transakcji", async () => {
    const a = await createCategory(userId, "A");
    const b = await createCategory(userId, "B");
    const t = await createTransaction(userId, {
      type: "EXPENSE",
      amount: 10,
      date: day(1),
      description: null,
      categoryIds: [a.id],
    });
    await updateTransaction(userId, t.id, {
      type: "EXPENSE",
      amount: 20,
      date: day(2),
      description: "zmiana",
      categoryIds: [b.id],
    });
    expect((await getTransaction(userId, t.id))?.categories.map((c) => c.name)).toEqual(["B"]);

    await deleteCategory(userId, b.id);
    const after = await getTransaction(userId, t.id);
    expect(after?.amount).toBe(20);
    expect(after?.categories).toEqual([]);
  });

  it("filtruje po kategorii i wyszukuje po opisie lub nazwie kategorii", async () => {
    const food = await createCategory(userId, "Jedzenie");
    const car = await createCategory(userId, "Transport");
    const base = { type: "EXPENSE" as const, amount: 1, date: day(5) };
    await createTransaction(userId, { ...base, description: "Paliwo", categoryIds: [car.id] });
    await createTransaction(userId, { ...base, description: "Obiad 100%", categoryIds: [food.id] });

    const byCategory = await getTransactions(userId, { categoryId: car.id });
    expect(byCategory.map((t) => t.description)).toEqual(["Paliwo"]);
    const byName = await getTransactions(userId, { query: "jedz" });
    expect(byName.map((t) => t.description)).toEqual(["Obiad 100%"]);
    expect(await getTransactions(userId, { query: "100%" })).toHaveLength(1);
    expect(await getTransactions(userId, { query: "x%" })).toHaveLength(0);
  });

  it("podsumowanie oddziela saldo od prognozy, a wykres kategorii pomija zaplanowane", async () => {
    const c = await createCategory(userId, "X");
    const add = (type: "INCOME" | "EXPENSE", amount: number, date: Date) =>
      createTransaction(userId, { type, amount, date, description: null, categoryIds: [c.id] });
    await add("INCOME", 5000, day(10));
    await add("EXPENSE", 120.5, day(11));
    await add("EXPENSE", 1500, day(28));

    expect(await getSummary(userId)).toEqual({
      totalIncome: 5000,
      totalExpense: 120.5,
      balance: 4879.5,
      plannedIncome: 0,
      plannedExpense: 1500,
      forecast: 3379.5,
    });
    expect(await getExpensesByCategory(userId)).toEqual([
      { categoryId: c.id, categoryName: "X", total: 120.5 },
    ]);
  });

  it("paginacja zwraca strony po 10 pozycji", async () => {
    const c = await createCategory(userId, "X");
    for (let i = 1; i <= 12; i++) {
      await createTransaction(userId, {
        type: "EXPENSE",
        amount: i,
        date: day(i),
        description: null,
        categoryIds: [c.id],
      });
    }
    const page2 = await getPaginatedTransactions(userId, undefined, 2);
    expect(page2).toMatchObject({ total: 12, page: 2, totalPages: 2 });
    expect(page2.items).toHaveLength(2);
  });

  it("użytkownik nie widzi, nie zmienia i nie usuwa transakcji innego użytkownika", async () => {
    const other = await createTestUser("ola@example.pl");
    const c = await createCategory(userId, "X");
    const input = { type: "EXPENSE" as const, amount: 5, date: day(1), description: null };
    const t = await createTransaction(userId, { ...input, categoryIds: [c.id] });

    expect(await getTransactions(other.id)).toEqual([]);
    expect(await getTransaction(other.id, t.id)).toBeUndefined();
    await updateTransaction(other.id, t.id, { ...input, amount: 999, categoryIds: [] });
    await deleteTransaction(other.id, t.id);
    const mine = await getTransaction(userId, t.id);
    expect(mine?.amount).toBe(5);
    expect(mine?.categories).toHaveLength(1);
  });
});

describe("budżety", () => {
  it("liczy wydatki zrealizowane i zaplanowane z kategorii budżetu w jego miesiącu, każdą transakcję raz", async () => {
    const food = await createCategory(userId, "Jedzenie");
    const rest = await createCategory(userId, "Restauracje");
    const car = await createCategory(userId, "Transport");
    const add = (
      amount: number,
      date: Date,
      ids: string[],
      type: "INCOME" | "EXPENSE" = "EXPENSE",
    ) => createTransaction(userId, { type, amount, date, description: null, categoryIds: ids });

    await add(312.45, day(12), [food.id]);
    await add(145, day(14), [food.id, rest.id]); // dwie kategorie budżetu – liczona raz
    await add(450, day(23), [food.id]); // zaplanowana
    await add(99, day(30, 10), [food.id]); // listopad – poza miesiącem budżetu
    await add(260, day(15), [car.id]); // kategoria spoza budżetu
    await add(1000, day(15), [food.id], "INCOME"); // przychód nie wlicza się do budżetu

    await createBudget(userId, {
      name: "Jedzenie",
      month: "2026-12",
      plannedAmount: 1000,
      categoryIds: [food.id, rest.id],
    });

    const [budget] = await getBudgets(userId, NOW);
    expect(budget).toMatchObject({
      name: "Jedzenie",
      month: "2026-12-01",
      plannedAmount: 1000,
      spent: 457.45,
      scheduled: 450,
      usedPercent: 46,
      forecastPercent: 91,
      exceeded: false,
    });
    expect(budget.categories.map((c) => c.name)).toEqual(["Jedzenie", "Restauracje"]);
  });

  it("budżet bez wydatków ma zerowe wykorzystanie; usunąć go może tylko właściciel", async () => {
    const other = await createTestUser("ola@example.pl");
    const c = await createCategory(userId, "X");
    const id = await createBudget(userId, {
      name: "Pusty",
      month: "2026-12",
      plannedAmount: 300,
      categoryIds: [c.id],
    });
    expect((await getBudgets(userId, NOW))[0]).toMatchObject({
      spent: 0,
      scheduled: 0,
      usedPercent: 0,
    });

    await deleteBudget(other.id, id);
    expect(await getBudgets(userId, NOW)).toHaveLength(1);
    await deleteBudget(userId, id);
    expect(await getBudgets(userId, NOW)).toHaveLength(0);
  });
});

describe("ustawienia", () => {
  it("domyślnie PLN, zapis waluty dla użytkownika", async () => {
    expect((await getSettings(userId)).currency).toBe("PLN");
    await updateSettings(userId, "EUR");
    await updateSettings(userId, "USD");
    expect((await getSettings(userId)).currency).toBe("USD");
  });
});
