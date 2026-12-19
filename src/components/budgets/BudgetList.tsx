"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { removeBudget } from "@/app/budgets/actions";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { RowActions } from "@/components/shared/RowActions";
import type { Currency } from "@/db/schema";
import type { BudgetWithUsage } from "@/services/budgets";
import { BudgetMeter } from "./BudgetMeter";

const monthLabel = (month: string) =>
  new Intl.DateTimeFormat("pl-PL", { month: "long", year: "numeric" }).format(
    new Date(`${month}T12:00:00`),
  );

export function BudgetList({
  budgets,
  currency,
}: {
  budgets: BudgetWithUsage[];
  currency: Currency;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [deleteId, setDeleteId] = useState<string | null>(null);

  if (budgets.length === 0) {
    return <p className="text-sm text-default-400">Nie zdefiniowano jeszcze żadnego budżetu.</p>;
  }

  const months = Map.groupBy(budgets, (budget) => budget.month);

  const handleDelete = () => {
    if (!deleteId) return;
    startTransition(async () => {
      await removeBudget(deleteId);
      setDeleteId(null);
      router.refresh();
    });
  };

  return (
    <div className="space-y-10">
      {[...months].map(([month, items]) => (
        <section key={month}>
          <h2 className="text-sm text-default-500 first-letter:uppercase">{monthLabel(month)}</h2>
          <div className="divide-y divide-divider">
            {items.map((budget) => (
              <BudgetMeter
                key={budget.id}
                budget={budget}
                currency={currency}
                actions={<RowActions onDelete={() => setDeleteId(budget.id)} />}
              />
            ))}
          </div>
        </section>
      ))}

      <ConfirmModal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Usuń budżet"
        message="Czy na pewno chcesz usunąć ten budżet? Transakcje pozostaną bez zmian."
        confirmText="Usuń"
        isDanger
      />
    </div>
  );
}
