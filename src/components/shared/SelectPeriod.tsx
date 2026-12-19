"use client";

import { Select, SelectItem } from "@heroui/select";
import { Input } from "@heroui/input";
import type { PeriodPreset } from "@/lib/dateRange";

export type { PeriodPreset };

type SelectPeriodProps = {
  preset: PeriodPreset;
  dateFrom?: string;
  dateTo?: string;
  onPresetChange: (preset: PeriodPreset) => void;
  onDateFromChange: (date: string) => void;
  onDateToChange: (date: string) => void;
};

const PRESETS: Array<{ value: PeriodPreset; label: string }> = [
  { value: "current-month", label: "Bieżący miesiąc" },
  { value: "previous-month", label: "Poprzedni miesiąc" },
  { value: "last-3-months", label: "Ostatnie 3 miesiące" },
  { value: "last-6-months", label: "Ostatnie 6 miesięcy" },
  { value: "last-12-months", label: "Ostatnie 12 miesięcy" },
  { value: "custom", label: "Własny zakres" },
];

export function SelectPeriod({
  preset,
  dateFrom,
  dateTo,
  onPresetChange,
  onDateFromChange,
  onDateToChange,
}: SelectPeriodProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {preset === "custom" && (
        <>
          <Input
            type="date"
            size="sm"
            aria-label="Od"
            className="w-40"
            value={dateFrom}
            onValueChange={onDateFromChange}
          />
          <Input
            type="date"
            size="sm"
            aria-label="Do"
            className="w-40"
            value={dateTo}
            onValueChange={onDateToChange}
          />
        </>
      )}
      <Select
        aria-label="Okres"
        size="sm"
        className="w-52"
        selectedKeys={[preset]}
        disallowEmptySelection
        onSelectionChange={(keys) => onPresetChange(Array.from(keys)[0] as PeriodPreset)}
      >
        {PRESETS.map((p) => (
          <SelectItem key={p.value}>{p.label}</SelectItem>
        ))}
      </Select>
    </div>
  );
}
