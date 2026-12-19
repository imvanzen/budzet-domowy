import type { Currency } from "@/db/schema";
import { formatCurrency } from "@/lib/format";
import type { SummaryData } from "@/lib/planning";

type SummaryCardsProps = SummaryData & { currency: Currency };

export function SummaryCards({
  totalIncome,
  totalExpense,
  balance,
  plannedIncome,
  plannedExpense,
  forecast,
  currency,
}: SummaryCardsProps) {
  const stats = [
    { label: "Wpływy", value: totalIncome, tone: "text-success" },
    { label: "Wydatki", value: totalExpense, tone: "" },
    { label: "Balans", value: balance, tone: balance < 0 ? "text-danger" : "" },
    {
      label: "Prognoza",
      value: forecast,
      tone: forecast < 0 ? "text-danger" : "",
      hint: [
        plannedIncome > 0 && `+${formatCurrency(plannedIncome, currency)}`,
        plannedExpense > 0 && `−${formatCurrency(plannedExpense, currency)}`,
      ]
        .filter(Boolean)
        .join(" / "),
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="space-y-1">
          <dt className="text-sm text-default-500">{stat.label}</dt>
          <dd className={`text-2xl font-medium tracking-tight sm:text-3xl ${stat.tone}`}>
            {formatCurrency(stat.value, currency)}
          </dd>
          {stat.hint && <dd className="text-xs text-default-400">zaplanowane {stat.hint}</dd>}
        </div>
      ))}
    </dl>
  );
}
