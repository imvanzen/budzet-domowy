import { getCategories } from "@/services/categories";
import { requireUserId } from "@/lib/auth";
import { TransactionFormPage } from "@/components/transactions/TransactionFormPage";

export default async function NewTransactionPage() {
  const categories = await getCategories(await requireUserId());

  return <TransactionFormPage categories={categories} title="Nowa transakcja" />;
}
