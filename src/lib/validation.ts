import type { TransactionType } from "@/db/schema";

export type TransactionInputLike = {
  amount: number;
  type: TransactionType;
  date: Date;
  description: string | null;
  categoryIds: string[];
};

// Zwraca komunikat błędu albo null, gdy dane transakcji są poprawne
export function validateTransaction(input: TransactionInputLike): string | null {
  if (!(input.amount > 0)) return "Kwota musi być większa od 0";
  if (input.type !== "INCOME" && input.type !== "EXPENSE") return "Wybierz typ transakcji";
  if (!(input.date instanceof Date) || isNaN(input.date.getTime())) return "Nieprawidłowa data";
  if (input.description && input.description.length > 500) {
    return "Opis nie może przekraczać 500 znaków";
  }
  if (!input.categoryIds || input.categoryIds.length === 0) {
    return "Wybierz co najmniej jedną kategorię";
  }
  return null;
}
