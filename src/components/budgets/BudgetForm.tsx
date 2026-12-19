"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import { Button } from "@heroui/button";
import { HiPlus } from "react-icons/hi2";
import { addBudget } from "@/app/budgets/actions";
import type { Category } from "@/db/schema";
import { selectionToIds } from "@/lib/selection";

const currentMonth = () => new Date().toLocaleDateString("sv-SE").slice(0, 7);

export function BudgetForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [month, setMonth] = useState(currentMonth);
  const [plannedAmount, setPlannedAmount] = useState("");
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await addBudget({
        name,
        month,
        plannedAmount: parseFloat(plannedAmount),
        categoryIds,
      });
      if (!result.success) {
        setError(result.error);
        return;
      }
      setName("");
      setPlannedAmount("");
      setCategoryIds([]);
      setError("");
      router.refresh();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <Input label="Nazwa" value={name} onValueChange={setName} />
      <Input label="Miesiąc" type="month" value={month} onValueChange={setMonth} />
      <Input
        label="Plan"
        type="number"
        step="0.01"
        placeholder="0.00"
        value={plannedAmount}
        onValueChange={setPlannedAmount}
      />
      <Select
        label="Kategorie"
        selectionMode="multiple"
        placeholder="Wybierz kategorie"
        selectedKeys={categoryIds}
        onSelectionChange={(keys) => setCategoryIds(selectionToIds(keys, categories.map((c) => c.id)))}
      >
        {categories.map((c) => (
          <SelectItem key={c.id}>{c.name}</SelectItem>
        ))}
      </Select>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <Button
        type="submit"
        color="primary"
        className="w-full"
        isLoading={pending}
        startContent={<HiPlus aria-hidden />}
      >
        Dodaj budżet
      </Button>
    </form>
  );
}
