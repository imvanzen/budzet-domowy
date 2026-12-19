"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, CardBody } from "@heroui/card";
import { Chip } from "@heroui/chip";
import { Button } from "@heroui/button";
import { HiTrash } from "react-icons/hi2";
import { removeBudget } from "@/app/budgets/actions";
import { formatCurrency } from "@/lib/format";
import type { BudgetWithUsage } from "@/services/budgets";
import type { Currency } from "@/db/schema";

const monthLabel = (month: string) =>
  new Intl.DateTimeFormat("pl-PL", { month: "long", year: "numeric" }).format(new Date(`${month}T12:00:00`));

export function BudgetList({ budgets, currency }: { budgets: BudgetWithUsage[]; currency: Currency }) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  if (budgets.length === 0) {
    return <p className="text-default-500">Nie zdefiniowano jeszcze żadnego budżetu.</p>;
  }

  return (
    <div className="space-y-3">
      {budgets.map((b) => {
        const used = Math.min(b.usedPercent, 100);
        const forecast = Math.max(0, Math.min(b.forecastPercent, 100) - used);
        return (
          <Card key={b.id} shadow="sm" data-testid="budget-card">
            <CardBody className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-lg font-semibold">{b.name}</p>
                  <p className="text-sm text-default-500">
                    {monthLabel(b.month)} · {b.categories.map((c) => c.name).join(", ")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {b.exceeded && (
                    <Chip color="danger" variant="flat" size="sm">
                      Prognoza przekracza plan
                    </Chip>
                  )}
                  <Button
                    size="sm"
                    variant="light"
                    color="danger"
                    startContent={<HiTrash aria-hidden />}
                    onPress={() =>
                      startTransition(async () => {
                        await removeBudget(b.id);
                        router.refresh();
                      })
                    }
                  >
                    Usuń
                  </Button>
                </div>
              </div>
              <div
                className="flex h-3 overflow-hidden rounded-full bg-default-200"
                role="img"
                aria-label={`Wykorzystano ${b.usedPercent}%, prognoza ${b.forecastPercent}%`}
              >
                <span className={b.exceeded ? "bg-danger" : "bg-primary"} style={{ width: `${used}%` }} />
                <span
                  className={b.exceeded ? "bg-danger-200" : "bg-primary-200"}
                  style={{ width: `${forecast}%` }}
                />
              </div>
              <p className="text-sm">
                Wydano {formatCurrency(b.spent, currency)} z {formatCurrency(b.plannedAmount, currency)} (
                {b.usedPercent}%), zaplanowano {formatCurrency(b.scheduled, currency)}, prognoza{" "}
                {b.forecastPercent}%
              </p>
            </CardBody>
          </Card>
        );
      })}
    </div>
  );
}
