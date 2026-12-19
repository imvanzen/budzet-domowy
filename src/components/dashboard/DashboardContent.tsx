"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { type DashboardData, getDashboardData } from "@/app/actions";
import { BudgetMeter } from "@/components/budgets/BudgetMeter";
import { Page } from "@/components/layout/Page";
import { Section } from "@/components/layout/Section";
import { type PeriodPreset, SelectPeriod } from "@/components/shared/SelectPeriod";
import type { Currency } from "@/db/schema";
import { getDateRangeFromPreset } from "@/lib/dateRange";
import { formatDateInput } from "@/lib/format";
import type { BudgetWithUsage } from "@/services/budgets";
import { ExpensesByCategory } from "./ExpensesByCategory";
import { IncomeExpenseBarChart } from "./IncomeExpenseBarChart";
import { SummaryCards } from "./SummaryCards";

type DashboardContentProps = {
  initialData: DashboardData;
  budgets: BudgetWithUsage[];
  currency: Currency;
};

export function DashboardContent({ initialData, budgets, currency }: DashboardContentProps) {
  const [preset, setPreset] = useState<PeriodPreset>("current-month");
  const now = new Date();
  const [dateFrom, setDateFrom] = useState(
    formatDateInput(new Date(now.getFullYear(), now.getMonth(), 1)),
  );
  const [dateTo, setDateTo] = useState(formatDateInput(now));
  const [data, setData] = useState<DashboardData>(initialData);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    startTransition(async () => {
      const { dateFrom: from, dateTo: to } = getDateRangeFromPreset(preset, dateFrom, dateTo);
      setData(await getDashboardData({ dateFrom: from, dateTo: to }));
    });
  }, [preset, dateFrom, dateTo]);

  return (
    <Page
      title="Przegląd"
      action={
        <SelectPeriod
          preset={preset}
          dateFrom={dateFrom}
          dateTo={dateTo}
          onPresetChange={setPreset}
          onDateFromChange={setDateFrom}
          onDateToChange={setDateTo}
        />
      }
    >
      <div
        className={`space-y-14 transition-opacity ${isPending ? "opacity-50" : ""}`}
        aria-busy={isPending}
      >
        <SummaryCards {...data.summary} currency={currency} />

        <div className="grid grid-cols-1 gap-14 lg:grid-cols-2">
          <Section title="Wydatki według kategorii">
            <ExpensesByCategory data={data.expensesByCategory} currency={currency} />
          </Section>
          <Section title="Wpływy i wydatki">
            <IncomeExpenseBarChart data={data.monthlyData} currency={currency} />
          </Section>
        </div>

        <Section
          title="Budżety w tym miesiącu"
          action={
            <Link href="/budgets" className="text-sm text-default-500 hover:text-foreground">
              Wszystkie budżety
            </Link>
          }
        >
          {budgets.length === 0 ? (
            <p className="text-sm text-default-400">Brak budżetów na ten miesiąc.</p>
          ) : (
            <div className="divide-y divide-divider">
              {budgets.map((budget) => (
                <BudgetMeter key={budget.id} budget={budget} currency={currency} />
              ))}
            </div>
          )}
        </Section>
      </div>
    </Page>
  );
}
