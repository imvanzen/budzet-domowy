"use client";

import { useState } from "react";
import { removeTransaction } from "@/app/transactions/actions";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { RowActions } from "@/components/shared/RowActions";
import type { Currency } from "@/db/schema";
import { transactionType } from "@/db/schema";
import { formatCurrency, formatDate } from "@/lib/format";
import type { TransactionWithCategories } from "@/services/transactions";

interface TransactionListProps {
  transactions: TransactionWithCategories[];
  currency: Currency;
  pendingIds?: Set<string>;
}

export function TransactionList({
  transactions,
  currency,
  pendingIds = new Set(),
}: TransactionListProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!deleteId) return;
    await removeTransaction(deleteId);
    setDeleteId(null);
  };

  if (transactions.length === 0) {
    return <p className="py-12 text-center text-sm text-default-400">Brak transakcji</p>;
  }

  return (
    <>
      <ul className="divide-y divide-divider">
        {transactions.map((transaction) => {
          const isPending = pendingIds.has(transaction.id);
          const isIncome = transaction.type === transactionType.INCOME;
          const categories = transaction.categories.map((c) => c.name).join(", ");

          return (
            <li
              key={transaction.id}
              className={`group flex items-center gap-4 py-3 ${isPending ? "opacity-60" : ""}`}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate">{transaction.description || categories || "Bez opisu"}</p>
                <p className="flex flex-wrap gap-x-2 text-sm text-default-400">
                  {transaction.description &&
                    categories &&
                    categories !== transaction.description && <span>{categories}</span>}
                  <span>{formatDate(transaction.date)}</span>
                  {transaction.planned && <span className="text-warning">Zaplanowana</span>}
                  {isPending && <span>Zapisywanie…</span>}
                </p>
              </div>
              <p className={`whitespace-nowrap ${isIncome ? "text-success" : ""}`}>
                {isIncome ? "+" : "−"}
                {formatCurrency(transaction.amount, currency)}
              </p>
              <RowActions
                editHref={`/transactions/${transaction.id}/edit`}
                onDelete={() => setDeleteId(transaction.id)}
                isDisabled={isPending}
              />
            </li>
          );
        })}
      </ul>

      <ConfirmModal
        isOpen={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Usuń transakcję"
        message="Czy na pewno chcesz usunąć tę transakcję? Tej operacji nie można cofnąć."
        confirmText="Usuń"
        isDanger
      />
    </>
  );
}
