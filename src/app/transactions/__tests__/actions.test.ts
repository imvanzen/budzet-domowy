import { describe, it, expect, vi, beforeEach } from "vitest";
import { addTransaction, editTransaction, removeTransaction } from "../actions";
import * as transactionsService from "@/services/transactions";
import * as categoriesService from "@/services/categories";

vi.mock("@/services/transactions", () => ({
  createTransaction: vi.fn(),
  updateTransaction: vi.fn(),
  deleteTransaction: vi.fn(),
  getPaginatedTransactions: vi.fn(),
  DEFAULT_PAGE_SIZE: 10,
}));
vi.mock("@/services/categories", () => ({ ownsCategories: vi.fn() }));
vi.mock("@/lib/auth", () => ({ requireUserId: vi.fn(async () => "user-1") }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const valid = {
  amount: 100,
  type: "EXPENSE" as const,
  date: new Date(),
  description: null,
  categoryIds: ["cat-1"],
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(categoriesService.ownsCategories).mockResolvedValue(true);
});

describe("addTransaction", () => {
  it("odrzuca kwotę niedodatnią i brak kategorii bez zapisu do bazy", async () => {
    expect(await addTransaction({ ...valid, amount: 0 })).toEqual({
      success: false,
      error: "Kwota musi być większa od 0",
    });
    expect(await addTransaction({ ...valid, categoryIds: [] })).toEqual({
      success: false,
      error: "Wybierz co najmniej jedną kategorię",
    });
    expect(transactionsService.createTransaction).not.toHaveBeenCalled();
  });

  it("przyjmuje transakcję z datą przyszłą (zaplanowaną)", async () => {
    const future = new Date();
    future.setDate(future.getDate() + 7);
    vi.mocked(transactionsService.createTransaction).mockResolvedValue({ id: "t-1" } as never);

    const result = await addTransaction({ ...valid, date: future });

    expect(result).toEqual({ success: true, data: { id: "t-1" } });
    expect(transactionsService.createTransaction).toHaveBeenCalledWith("user-1", {
      ...valid,
      date: future,
    });
  });

  it("odrzuca kategorie innego użytkownika", async () => {
    vi.mocked(categoriesService.ownsCategories).mockResolvedValue(false);
    expect(await addTransaction(valid)).toEqual({ success: false, error: "Nieznana kategoria" });
    expect(transactionsService.createTransaction).not.toHaveBeenCalled();
  });

  it("zwraca komunikat przy błędzie bazy danych", async () => {
    vi.mocked(transactionsService.createTransaction).mockRejectedValue(new Error("db"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await addTransaction(valid)).toEqual({
      success: false,
      error: "Wystąpił błąd podczas dodawania transakcji",
    });
  });
});

describe("editTransaction i removeTransaction", () => {
  it("przekazują identyfikator użytkownika do warstwy usług", async () => {
    expect(await editTransaction("t-1", valid)).toEqual({ success: true });
    expect(transactionsService.updateTransaction).toHaveBeenCalledWith("user-1", "t-1", valid);

    expect(await removeTransaction("t-1")).toEqual({ success: true });
    expect(transactionsService.deleteTransaction).toHaveBeenCalledWith("user-1", "t-1");
  });

  it("edycja waliduje dane", async () => {
    expect(await editTransaction("t-1", { ...valid, description: "x".repeat(501) })).toEqual({
      success: false,
      error: "Opis nie może przekraczać 500 znaków",
    });
  });
});
