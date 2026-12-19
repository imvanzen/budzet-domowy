"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { DatePicker, Tab, Tabs, Textarea } from "@heroui/react";
import type { DateValue } from "@internationalized/date";
import { today, getLocalTimeZone } from "@internationalized/date";
import { editTransaction } from "@/app/transactions/actions";
import { calendarDateToDate, dateToCalendarDate } from "@/lib/dateRange";
import { isPlanned } from "@/lib/planning";
import { setPendingTransaction } from "@/lib/pending-transaction";
import { showSyncToast } from "@/lib/sync-toast";
import type { Category, TransactionType } from "@/db/schema";
import { selectionToIds } from "@/lib/selection";
import type { TransactionWithCategories } from "@/services/transactions";

interface TransactionFormProps {
  categories: Category[];
  transaction?: TransactionWithCategories;
  onCancel?: () => void;
}

type FieldErrors = {
  amount?: string;
  categories?: string;
  description?: string;
};

export function TransactionForm({ categories, transaction, onCancel }: TransactionFormProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const isEditMode = !!transaction;

  const [amount, setAmount] = useState(transaction?.amount.toString() ?? "");
  const [type, setType] = useState<TransactionType>(transaction?.type ?? "EXPENSE");
  const [dateValue, setDateValue] = useState<DateValue>(() =>
    transaction ? dateToCalendarDate(new Date(transaction.date)) : today(getLocalTimeZone()),
  );
  const [categoryIds, setCategoryIds] = useState<string[]>(
    transaction?.categories.map((c) => c.id) ?? [],
  );
  const [description, setDescription] = useState(transaction?.description ?? "");

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};
    const parsedAmount = parseFloat(amount);

    if (!parsedAmount || parsedAmount <= 0) {
      errors.amount = "Kwota musi być większa od 0";
    }

    if (categoryIds.length === 0) {
      errors.categories = "Wybierz co najmniej jedną kategorię";
    }

    if (description.length > 500) {
      errors.description = "Opis nie może przekraczać 500 znaków";
    }

    return errors;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const errors = validate();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    const parsedAmount = parseFloat(amount);
    const selectedDate = calendarDateToDate(dateValue);
    const selectedCategories = categories.filter((c) => categoryIds.includes(c.id));

    if (isEditMode) {
      startTransition(async () => {
        await showSyncToast(
          async () => {
            const result = await editTransaction(transaction.id, {
              amount: parsedAmount,
              type,
              date: selectedDate,
              categoryIds,
              description: description || null,
            });

            if (!result.success) {
              throw new Error(result.error);
            }

            router.push("/transactions");
            return result;
          },
          {
            loading: "Zapisywanie transakcji...",
            success: "Transakcja została zaktualizowana",
            error: "Nie udało się zapisać transakcji",
          },
        );
      });
      return;
    }

    setPendingTransaction({
      tempId: `pending-${crypto.randomUUID()}`,
      amount: parsedAmount,
      type,
      date: selectedDate.toISOString(),
      categories: selectedCategories.map((c) => ({ id: c.id, name: c.name })),
      description: description || null,
    });

    router.push("/transactions");
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-5" noValidate>
      <Tabs
        aria-label="Typ"
        fullWidth
        selectedKey={type}
        onSelectionChange={(key) => setType(key as TransactionType)}
      >
        <Tab key="EXPENSE" title="Wydatek" />
        <Tab key="INCOME" title="Przychód" />
      </Tabs>

      <Input
        label="Kwota"
        type="number"
        step="0.01"
        inputMode="decimal"
        value={amount}
        onValueChange={(value) => {
          setAmount(value);
          setFieldErrors((prev) => ({ ...prev, amount: undefined }));
        }}
        placeholder="0,00"
        isInvalid={!!fieldErrors.amount}
        errorMessage={fieldErrors.amount}
      />

      <DatePicker
        label="Data"
        value={dateValue}
        onChange={(value) => value && setDateValue(value)}
        showMonthAndYearPickers
        description={
          isPlanned(calendarDateToDate(dateValue))
            ? "Data w przyszłości: transakcja będzie zaplanowana"
            : undefined
        }
      />

      <Select
        label="Kategorie"
        selectionMode="multiple"
        placeholder="Wybierz kategorie"
        selectedKeys={categoryIds}
        onSelectionChange={(keys) => {
          setCategoryIds(
            selectionToIds(
              keys,
              categories.map((c) => c.id),
            ),
          );
          setFieldErrors((prev) => ({ ...prev, categories: undefined }));
        }}
        isInvalid={!!fieldErrors.categories}
        errorMessage={fieldErrors.categories}
      >
        {categories.map((category) => (
          <SelectItem key={category.id}>{category.name}</SelectItem>
        ))}
      </Select>

      <Textarea
        label="Opis"
        value={description}
        onValueChange={(value: string) => {
          setDescription(value);
          setFieldErrors((prev) => ({ ...prev, description: undefined }));
        }}
        placeholder="Opcjonalnie"
        minRows={2}
        isInvalid={!!fieldErrors.description}
        errorMessage={fieldErrors.description}
      />

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <Button variant="light" onPress={onCancel}>
            Anuluj
          </Button>
        )}
        <Button type="submit" color="primary">
          {isEditMode ? "Zapisz" : "Dodaj transakcję"}
        </Button>
      </div>
    </form>
  );
}
