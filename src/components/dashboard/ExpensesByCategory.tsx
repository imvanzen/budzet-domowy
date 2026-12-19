import type { Currency } from "@/db/schema";
import { formatCurrency } from "@/lib/format";
import type { CategoryExpense } from "@/services/transactions";

type ExpensesByCategoryProps = {
  data: CategoryExpense[];
  currency: Currency;
};

export function ExpensesByCategory({ data, currency }: ExpensesByCategoryProps) {
  if (data.length === 0) {
    return <p className="text-sm text-default-400">Brak wydatków w tym okresie.</p>;
  }

  const rows = [...data].sort((a, b) => b.total - a.total);
  const sum = rows.reduce((total, row) => total + row.total, 0);
  const max = rows[0].total;

  return (
    <ul className="space-y-4">
      {rows.map((row) => (
        <li key={row.categoryId ?? row.categoryName} className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span>{row.categoryName}</span>
            <span>
              {formatCurrency(row.total, currency)}
              <span className="ml-2 inline-block w-10 text-right text-default-400">
                {Math.round((row.total / sum) * 100)}%
              </span>
            </span>
          </div>
          <div className="h-1 rounded-full bg-default-100">
            <div
              className="h-full rounded-full bg-foreground/70"
              style={{ width: `${(row.total / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
