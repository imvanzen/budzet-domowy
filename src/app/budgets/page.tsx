import { HiChartPie, HiPlusCircle, HiQueueList } from "react-icons/hi2";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { BudgetForm } from "@/components/budgets/BudgetForm";
import { BudgetList } from "@/components/budgets/BudgetList";
import { getBudgets } from "@/services/budgets";
import { getCategories } from "@/services/categories";
import { getSettings } from "@/services/settings";
import { requireUserId } from "@/lib/auth";

export default async function BudgetsPage() {
  const userId = await requireUserId();
  const [budgets, categories, settings] = await Promise.all([
    getBudgets(userId),
    getCategories(userId),
    getSettings(userId),
  ]);

  return (
    <div className="container mx-auto max-w-6xl space-y-6 p-6">
      <h1 className="flex items-center gap-3 text-3xl font-bold">
        <HiChartPie className="text-primary" aria-hidden />
        Budżety
      </h1>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader className="flex items-center gap-2">
            <HiPlusCircle className="text-xl text-primary" aria-hidden />
            <h2 className="text-xl font-semibold">Dodaj budżet</h2>
          </CardHeader>
          <CardBody>
            <BudgetForm categories={categories} />
          </CardBody>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader className="flex items-center gap-2">
            <HiQueueList className="text-xl text-primary" aria-hidden />
            <h2 className="text-xl font-semibold">Budżety miesięczne</h2>
          </CardHeader>
          <CardBody>
            <BudgetList budgets={budgets} currency={settings.currency} />
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
