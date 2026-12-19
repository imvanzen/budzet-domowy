import { notFound } from "next/navigation";
import { getCategories } from "@/services/categories";
import { requireUserId } from "@/lib/auth";
import { getTransaction } from "@/services/transactions";
import { TransactionFormPage } from "@/components/transactions/TransactionFormPage";

export default async function EditTransactionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const userId = await requireUserId();
  const [transaction, categories] = await Promise.all([
    getTransaction(userId, id),
    getCategories(userId),
  ]);

  if (!transaction) notFound();

  return (
    <TransactionFormPage
      categories={categories}
      transaction={transaction}
      title="Edycja transakcji"
    />
  );
}
