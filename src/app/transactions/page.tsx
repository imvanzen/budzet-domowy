import { TransactionsManager } from "@/components/transactions/TransactionsManager";
import { getCategories } from "@/services/categories";
import { getSettings } from "@/services/settings";
import { getPaginatedTransactions } from "@/services/transactions";
import { requireUserId } from "@/lib/auth";

export default async function TransactionsPage() {
  const userId = await requireUserId();
  const [initialData, categories, settings] = await Promise.all([
    getPaginatedTransactions(userId),
    getCategories(userId),
    getSettings(userId),
  ]);

  return (
    <TransactionsManager
      initialData={initialData}
      categories={categories}
      currency={settings.currency}
    />
  );
}
