import { describe, it, expect, vi, beforeEach } from "vitest";
import { addCategory, editCategory, removeCategory } from "../actions";
import * as categoriesService from "@/services/categories";

vi.mock("@/services/categories", () => ({
  createCategory: vi.fn(),
  updateCategory: vi.fn(),
  deleteCategory: vi.fn(),
}));
vi.mock("@/lib/auth", () => ({ requireUserId: vi.fn(async () => "user-1") }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

beforeEach(() => vi.clearAllMocks());

describe("addCategory", () => {
  it("odrzuca pustą i zbyt długą nazwę", async () => {
    expect(await addCategory({ name: "  " })).toEqual({
      success: false,
      error: "Nazwa kategorii jest wymagana",
    });
    expect(await addCategory({ name: "a".repeat(101) })).toEqual({
      success: false,
      error: "Nazwa nie może przekraczać 100 znaków",
    });
    expect(categoriesService.createCategory).not.toHaveBeenCalled();
  });

  it("tworzy kategorię zalogowanego użytkownika", async () => {
    vi.mocked(categoriesService.createCategory).mockResolvedValue({ id: "c-1" } as never);
    expect(await addCategory({ name: "Jedzenie" })).toEqual({ success: true, data: { id: "c-1" } });
    expect(categoriesService.createCategory).toHaveBeenCalledWith("user-1", "Jedzenie");
  });

  it("zgłasza powtórzoną nazwę (naruszenie unikalności 23505)", async () => {
    vi.mocked(categoriesService.createCategory).mockRejectedValue({ code: "23505" });
    expect(await addCategory({ name: "Jedzenie" })).toEqual({
      success: false,
      error: "Kategoria o tej nazwie już istnieje",
    });
  });
});

describe("editCategory i removeCategory", () => {
  it("przekazują identyfikator użytkownika", async () => {
    expect(await editCategory("c-1", { name: "Nowa" })).toEqual({ success: true });
    expect(categoriesService.updateCategory).toHaveBeenCalledWith("user-1", "c-1", "Nowa");
    expect(await removeCategory("c-1")).toEqual({ success: true });
    expect(categoriesService.deleteCategory).toHaveBeenCalledWith("user-1", "c-1");
  });
});
