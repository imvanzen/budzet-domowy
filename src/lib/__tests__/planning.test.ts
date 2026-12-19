import { describe, it, expect } from "vitest";
import { isPlanned, summarize, budgetUsage } from "@/lib/planning";
import { validateTransaction } from "@/lib/validation";

const NOW = new Date(2026, 11, 19, 10, 0);

describe("isPlanned", () => {
  it("transakcja z datą przyszłą jest zaplanowana, z dzisiejszą i wcześniejszą zrealizowana", () => {
    expect(isPlanned(new Date(2026, 11, 20, 0, 0), NOW)).toBe(true);
    expect(isPlanned(new Date(2026, 11, 19, 23, 59), NOW)).toBe(false);
    expect(isPlanned(new Date(2026, 11, 1), NOW)).toBe(false);
  });
});

describe("summarize", () => {
  it("oddziela operacje zaplanowane od zrealizowanych i zaokrągla do groszy", () => {
    const d = (day: number) => new Date(2026, 11, day, 12);
    expect(
      summarize(
        [
          { type: "INCOME", amount: 5000, date: d(10) },
          { type: "EXPENSE", amount: 120.5, date: d(11) },
          { type: "EXPENSE", amount: 0.1, date: d(12) },
          { type: "EXPENSE", amount: 0.2, date: d(12) },
          { type: "EXPENSE", amount: 1500, date: d(28) },
          { type: "INCOME", amount: 300, date: d(30) },
        ],
        NOW,
      ),
    ).toEqual({
      totalIncome: 5000,
      totalExpense: 120.8,
      balance: 4879.2,
      plannedIncome: 300,
      plannedExpense: 1500,
      forecast: 3679.2,
    });
  });
});

describe("budgetUsage", () => {
  it("uwzględnia wydatki zaplanowane i wykrywa przekroczenie", () => {
    expect(budgetUsage(1000, 600, 300)).toEqual({
      usedPercent: 60,
      forecastPercent: 90,
      exceeded: false,
    });
    expect(budgetUsage(1000, 600, 500)).toEqual({
      usedPercent: 60,
      forecastPercent: 110,
      exceeded: true,
    });
  });
});

describe("validateTransaction", () => {
  const valid = {
    type: "EXPENSE" as const,
    amount: 10,
    date: NOW,
    description: null,
    categoryIds: ["a"],
  };
  it("akceptuje poprawne dane, także z datą przyszłą", () => {
    expect(validateTransaction(valid)).toBeNull();
    expect(validateTransaction({ ...valid, date: new Date(2030, 0, 1) })).toBeNull();
  });
  it("odrzuca kwotę niedodatnią, brak kategorii i zbyt długi opis", () => {
    expect(validateTransaction({ ...valid, amount: 0 })).toMatch(/Kwota/);
    expect(validateTransaction({ ...valid, categoryIds: [] })).toMatch(/kategori/);
    expect(validateTransaction({ ...valid, description: "x".repeat(501) })).toMatch(/500/);
  });
});
