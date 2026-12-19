"use client";

import { useRouter } from "next/navigation";
import { Page } from "@/components/layout/Page";
import type { Category } from "@/db/schema";
import type { TransactionWithCategories } from "@/services/transactions";
import { TransactionForm } from "./TransactionForm";

type TransactionFormPageProps = {
  categories: Category[];
  transaction?: TransactionWithCategories;
  title: string;
};

export function TransactionFormPage({ categories, transaction, title }: TransactionFormPageProps) {
  const router = useRouter();

  return (
    <Page title={title}>
      <TransactionForm
        categories={categories}
        transaction={transaction}
        onCancel={() => router.push("/transactions")}
      />
    </Page>
  );
}
