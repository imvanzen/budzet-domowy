import { BudgetForm } from "@/components/budgets/BudgetForm";
import { BudgetList } from "@/components/budgets/BudgetList";
import { Page } from "@/components/layout/Page";
import { Section } from "@/components/layout/Section";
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
    <Page title="Budżety">
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <BudgetList budgets={budgets} currency={settings.currency} />
        </div>
        <Section title="Nowy budżet">
          <BudgetForm categories={categories} />
        </Section>
      </div>
    </Page>
  );
}
