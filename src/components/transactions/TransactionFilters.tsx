"use client";

import { Input } from "@heroui/input";
import { Select, SelectItem } from "@heroui/select";
import type { DateValue } from "@internationalized/date";
import type { RangeValue } from "@react-types/shared";
import { HiMagnifyingGlass } from "react-icons/hi2";
import type { Category, TransactionType } from "@/db/schema";
import { transactionType } from "@/db/schema";
import type { TransactionPeriodPreset } from "@/lib/dateRange";
import { TransactionDateRangeFilter } from "./TransactionDateRangeFilter";

type TransactionFiltersProps = {
  categories: Category[];
  selectedType?: TransactionType | "ALL";
  selectedCategoryId?: string | "ALL";
  datePreset: TransactionPeriodPreset;
  dateRange: RangeValue<DateValue>;
  searchPhrase?: string;
  onTypeChange: (type: TransactionType | "ALL") => void;
  onCategoryChange: (categoryId: string | "ALL") => void;
  onDateFilterChange: (preset: TransactionPeriodPreset, range: RangeValue<DateValue>) => void;
  onSearchChange: (phrase: string) => void;
};

export function TransactionFilters({
  categories,
  selectedType = "ALL",
  selectedCategoryId = "ALL",
  datePreset,
  dateRange,
  searchPhrase = "",
  onTypeChange,
  onCategoryChange,
  onDateFilterChange,
  onSearchChange,
}: TransactionFiltersProps) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Input
        className="col-span-2 lg:col-span-1"
        size="sm"
        label="Szukaj"
        placeholder="Opis lub kategoria"
        value={searchPhrase}
        onValueChange={onSearchChange}
        aria-label="Szukaj"
        isClearable
        onClear={() => onSearchChange("")}
        startContent={<HiMagnifyingGlass className="text-default-400" aria-hidden />}
      />

      <Select
        size="sm"
        label="Typ transakcji"
        selectedKeys={selectedType ? [selectedType] : []}
        onSelectionChange={(keys) => {
          const selected = Array.from(keys)[0] as string;
          onTypeChange((selected || "ALL") as TransactionType | "ALL");
        }}
        placeholder="Wszystkie"
      >
        <SelectItem key="ALL">Wszystkie</SelectItem>
        <SelectItem key={transactionType.INCOME}>Przychód</SelectItem>
        <SelectItem key={transactionType.EXPENSE}>Wydatek</SelectItem>
      </Select>

      <Select
        size="sm"
        label="Kategoria"
        selectedKeys={selectedCategoryId ? [selectedCategoryId] : []}
        onSelectionChange={(keys) => {
          const selected = Array.from(keys)[0] as string;
          onCategoryChange((selected || "ALL") as string | "ALL");
        }}
        placeholder="Wszystkie"
      >
        {[{ id: "ALL", name: "Wszystkie" }, ...categories].map((item) => (
          <SelectItem key={item.id}>{item.name}</SelectItem>
        ))}
      </Select>

      <TransactionDateRangeFilter
        preset={datePreset}
        dateRange={dateRange}
        onDateFilterChange={onDateFilterChange}
      />
    </div>
  );
}
