"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Currency } from "@/db/schema";
import { formatCurrency } from "@/lib/format";
import type { MonthlyData } from "@/services/transactions";

type IncomeExpenseBarChartProps = {
  data: MonthlyData[];
  currency: Currency;
};

const monthLabel = (month: string) =>
  new Intl.DateTimeFormat("pl-PL", { month: "short", year: "2-digit" }).format(
    new Date(`${month}-01T12:00:00`),
  );

const compact = new Intl.NumberFormat("pl-PL", { notation: "compact" });

export function IncomeExpenseBarChart({ data, currency }: IncomeExpenseBarChartProps) {
  if (data.length === 0) {
    return <p className="text-sm text-default-400">Brak transakcji w tym okresie.</p>;
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-4 text-xs text-default-500">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-success" />
          Wpływy
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-default-300" />
          Wydatki
        </span>
      </div>
      <ResponsiveContainer width="100%" height={240} className="text-default-400">
        <BarChart data={data} barGap={4} margin={{ left: 0, right: 0, top: 4, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="currentColor" strokeOpacity={0.15} />
          <XAxis
            dataKey="month"
            tickFormatter={monthLabel}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "currentColor", fontSize: 12 }}
          />
          <YAxis
            width={48}
            tickFormatter={(value) => compact.format(value)}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "currentColor", fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: "currentColor", fillOpacity: 0.06 }}
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className="rounded-lg bg-content1 px-3 py-2 text-sm text-foreground shadow-large">
                  <p className="mb-1 text-default-500">{monthLabel(String(label))}</p>
                  <p>Wpływy {formatCurrency(Number(payload[0].value), currency)}</p>
                  <p>Wydatki {formatCurrency(Number(payload[1]?.value ?? 0), currency)}</p>
                </div>
              ) : null
            }
          />
          <Bar
            dataKey="income"
            name="Wpływy"
            fill="currentColor"
            className="text-success"
            radius={3}
            maxBarSize={24}
          />
          <Bar
            dataKey="expense"
            name="Wydatki"
            fill="currentColor"
            className="text-default-300"
            radius={3}
            maxBarSize={24}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
