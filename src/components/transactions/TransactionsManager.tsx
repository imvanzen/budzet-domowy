"use client";

import { Pagination, button } from "@heroui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { addTransaction, getFilteredTransactions } from "@/app/transactions/actions";
import { Page } from "@/components/layout/Page";
import type { Category, Currency } from "@/db/schema";
import { useTransactionFiltersUrl } from "@/hooks/use-transaction-filters-url";
import { consumePendingTransaction } from "@/lib/pending-transaction";
import { isPlanned } from "@/lib/planning";
import { showSyncToast } from "@/lib/sync-toast";
import { buildTransactionFiltersFromUrlState } from "@/lib/transaction-filters-url";
import type { PaginatedResult, TransactionWithCategories } from "@/services/transactions";
import { TransactionFilters } from "./TransactionFilters";
import { TransactionList } from "./TransactionList";

type TransactionsManagerProps = {
  initialData: PaginatedResult<TransactionWithCategories>;
  categories: Category[];
  currency: Currency;
};

export function TransactionsManager({
  initialData,
  categories,
  currency,
}: TransactionsManagerProps) {
  const router = useRouter();
  const categoryIds = useMemo(() => categories.map((category) => category.id), [categories]);

  const {
    selectedType,
    selectedCategoryId,
    datePreset,
    dateRange,
    searchInput,
    debouncedSearchPhrase,
    page,
    setType,
    setCategoryId,
    setDateFilter,
    setSearchInput,
    setPage,
  } = useTransactionFiltersUrl({
    categoryIds,
  });

  const [data, setData] = useState(initialData);
  const [isPending, startTransition] = useTransition();
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const pendingSyncStarted = useRef(false);

  useEffect(() => {
    const pending = consumePendingTransaction();
    if (!pending || pendingSyncStarted.current) return;

    pendingSyncStarted.current = true;

    const optimisticTransaction: TransactionWithCategories = {
      id: pending.tempId,
      userId: "",
      amount: pending.amount,
      type: pending.type,
      date: new Date(pending.date),
      description: pending.description,
      createdAt: new Date(),
      updatedAt: new Date(),
      categories: pending.categories,
      planned: isPlanned(new Date(pending.date)),
    };

    setPendingIds((prev) => new Set(prev).add(pending.tempId));
    setData((prev) => ({
      ...prev,
      items: [optimisticTransaction, ...prev.items],
      total: prev.total + 1,
    }));

    startTransition(async () => {
      try {
        await showSyncToast(
          async () => {
            const result = await addTransaction({
              amount: pending.amount,
              type: pending.type,
              date: new Date(pending.date),
              description: pending.description,
              categoryIds: pending.categories.map((c) => c.id),
            });

            if (!result.success) {
              throw new Error(result.error);
            }

            const filters = buildTransactionFiltersFromUrlState({
              selectedType,
              selectedCategoryId,
              dateRange,
              searchPhrase: debouncedSearchPhrase,
            });
            const refreshed = await getFilteredTransactions(filters, 1);
            setData(refreshed);
            setPage(1);
            router.refresh();
            return result;
          },
          {
            loading: "Zapisywanie transakcji...",
            success: "Transakcja została dodana",
            error: "Nie udało się dodać transakcji",
          },
        );
      } catch {
        setData((prev) => ({
          ...prev,
          items: prev.items.filter((item) => item.id !== pending.tempId),
          total: Math.max(0, prev.total - 1),
        }));
      } finally {
        setPendingIds((prev) => {
          const next = new Set(prev);
          next.delete(pending.tempId);
          return next;
        });
      }
    });
  }, [router, selectedType, selectedCategoryId, dateRange, debouncedSearchPhrase, setPage]);

  useEffect(() => {
    const fetchFilteredTransactions = () => {
      startTransition(async () => {
        const filters = buildTransactionFiltersFromUrlState({
          selectedType,
          selectedCategoryId,
          dateRange,
          searchPhrase: debouncedSearchPhrase,
        });

        const result = await getFilteredTransactions(filters, page);
        setData(result);
      });
    };

    fetchFilteredTransactions();
  }, [selectedType, selectedCategoryId, dateRange, debouncedSearchPhrase, page]);

  return (
    <Page
      title="Transakcje"
      meta={data.total}
      action={
        <Link href="/transactions/new" className={button({ color: "primary", size: "sm" })}>
          Dodaj transakcję
        </Link>
      }
    >
      <div className="space-y-6">
        <TransactionFilters
          categories={categories}
          selectedType={selectedType}
          selectedCategoryId={selectedCategoryId}
          datePreset={datePreset}
          dateRange={dateRange}
          searchPhrase={searchInput}
          onTypeChange={setType}
          onCategoryChange={setCategoryId}
          onDateFilterChange={setDateFilter}
          onSearchChange={setSearchInput}
        />

        <div
          className={`transition-opacity ${isPending ? "opacity-50" : ""}`}
          aria-busy={isPending}
        >
          <TransactionList transactions={data.items} currency={currency} pendingIds={pendingIds} />
        </div>

        {data.totalPages > 1 && (
          <Pagination
            className="flex justify-center"
            total={data.totalPages}
            page={page}
            onChange={setPage}
            showControls
            variant="light"
            size="sm"
            aria-label="Paginacja transakcji"
          />
        )}
      </div>
    </Page>
  );
}
