// Reguły dziedzinowe niezależne od bazy danych: transakcje zaplanowane, podsumowania, budżety

export type Amounts = { type: "INCOME" | "EXPENSE"; amount: number; date: Date };

export type SummaryData = {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  plannedIncome: number;
  plannedExpense: number;
  forecast: number;
};

export function endOfDay(now: Date = new Date()): Date {
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return end;
}

// Transakcja z datą późniejszą niż dzień bieżący jest zaplanowana
export function isPlanned(date: Date, now: Date = new Date()): boolean {
  return date.getTime() > endOfDay(now).getTime();
}

const round = (x: number) => Math.round(x * 100) / 100;

// Sumy transakcji zrealizowanych i zaplanowanych; saldo obejmuje tylko zrealizowane
export function summarize(items: Amounts[], now: Date = new Date()): SummaryData {
  let totalIncome = 0;
  let totalExpense = 0;
  let plannedIncome = 0;
  let plannedExpense = 0;

  for (const t of items) {
    const planned = isPlanned(new Date(t.date), now);
    if (t.type === "INCOME") {
      if (planned) plannedIncome += t.amount;
      else totalIncome += t.amount;
    } else if (planned) plannedExpense += t.amount;
    else totalExpense += t.amount;
  }

  return {
    totalIncome: round(totalIncome),
    totalExpense: round(totalExpense),
    balance: round(totalIncome - totalExpense),
    plannedIncome: round(plannedIncome),
    plannedExpense: round(plannedExpense),
    forecast: round(totalIncome + plannedIncome - totalExpense - plannedExpense),
  };
}

export type BudgetUsage = { usedPercent: number; forecastPercent: number; exceeded: boolean };

// Stopień wykorzystania budżetu z uwzględnieniem wydatków zaplanowanych
export function budgetUsage(planned: number, spent: number, scheduled: number): BudgetUsage {
  return {
    usedPercent: Math.round((spent / planned) * 100),
    forecastPercent: Math.round(((spent + scheduled) / planned) * 100),
    exceeded: spent + scheduled > planned,
  };
}
