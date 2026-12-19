import type { Currency } from "@/db/schema";
import { formatCurrency } from "@/lib/format";
import type { BudgetWithUsage } from "@/services/budgets";

type BudgetMeterProps = {
  budget: BudgetWithUsage;
  currency: Currency;
  actions?: React.ReactNode;
};

export function BudgetMeter({ budget, currency, actions }: BudgetMeterProps) {
  const used = Math.min(budget.usedPercent, 100);
  const forecast = Math.max(0, Math.min(budget.forecastPercent, 100) - used);
  const remaining = budget.plannedAmount - budget.spent - budget.scheduled;
  const categories = budget.categories.map((c) => c.name).join(", ");

  return (
    <div className="group space-y-2 py-4" data-testid="budget-card">
      <div className="flex items-center justify-between gap-4">
        <p className="min-w-0 truncate">
          {budget.name}
          {categories !== budget.name && (
            <span className="ml-2 text-sm text-default-400">{categories}</span>
          )}
        </p>
        <div className="flex items-center gap-2">
          <p className="text-sm whitespace-nowrap">
            {formatCurrency(budget.spent, currency)}
            <span className="text-default-400">
              {" "}
              z {formatCurrency(budget.plannedAmount, currency)}
            </span>
          </p>
          {actions}
        </div>
      </div>
      <div
        className="flex h-1.5 overflow-hidden rounded-full bg-default-100"
        role="img"
        aria-label={`Wykorzystano ${budget.usedPercent}%, prognoza ${budget.forecastPercent}%`}
      >
        <span
          className={budget.exceeded ? "bg-danger" : "bg-foreground/70"}
          style={{ width: `${used}%` }}
        />
        <span
          className={budget.exceeded ? "bg-danger/30" : "bg-foreground/20"}
          style={{ width: `${forecast}%` }}
        />
      </div>
      <p className="text-xs text-default-400">
        {budget.exceeded ? (
          <span className="text-danger">
            Prognoza przekracza plan o {formatCurrency(-remaining, currency)}
          </span>
        ) : (
          <>Zostało {formatCurrency(remaining, currency)}</>
        )}
        {budget.scheduled > 0 && <> · zaplanowane {formatCurrency(budget.scheduled, currency)}</>}
        {` · prognoza ${budget.forecastPercent}%`}
      </p>
    </div>
  );
}
