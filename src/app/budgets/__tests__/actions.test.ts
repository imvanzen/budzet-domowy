import { describe, it, expect, vi, beforeEach } from "vitest";
import { addBudget, removeBudget } from "../actions";
import * as budgetsService from "@/services/budgets";
import * as categoriesService from "@/services/categories";

vi.mock("@/services/budgets", () => ({ createBudget: vi.fn(), deleteBudget: vi.fn() }));
vi.mock("@/services/categories", () => ({ ownsCategories: vi.fn() }));
vi.mock("@/lib/auth", () => ({ requireUserId: vi.fn(async () => "user-1") }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const valid = { name: "Jedzenie", month: "2026-12", plannedAmount: 1500, categoryIds: ["c-1"] };

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(categoriesService.ownsCategories).mockResolvedValue(true);
});

describe("addBudget", () => {
  it("odrzuca niepełne dane", async () => {
    expect((await addBudget({ ...valid, name: "" })).success).toBe(false);
    expect((await addBudget({ ...valid, month: "12.2026" })).success).toBe(false);
    expect((await addBudget({ ...valid, plannedAmount: 0 })).success).toBe(false);
    expect(await addBudget({ ...valid, categoryIds: [] })).toEqual({
      success: false,
      error: "Wybierz co najmniej jedną kategorię",
    });
    expect(budgetsService.createBudget).not.toHaveBeenCalled();
  });

  it("tworzy budżet zalogowanego użytkownika", async () => {
    vi.mocked(budgetsService.createBudget).mockResolvedValue("b-1");
    expect(await addBudget(valid)).toEqual({ success: true, data: { id: "b-1" } });
    expect(budgetsService.createBudget).toHaveBeenCalledWith("user-1", valid);
  });

  it("odrzuca kategorie innego użytkownika", async () => {
    vi.mocked(categoriesService.ownsCategories).mockResolvedValue(false);
    expect(await addBudget(valid)).toEqual({ success: false, error: "Nieznana kategoria" });
  });
});

describe("removeBudget", () => {
  it("usuwa budżet z identyfikatorem użytkownika", async () => {
    expect(await removeBudget("b-1")).toEqual({ success: true });
    expect(budgetsService.deleteBudget).toHaveBeenCalledWith("user-1", "b-1");
  });
});
