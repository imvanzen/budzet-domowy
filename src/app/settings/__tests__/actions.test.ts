import { describe, it, expect, vi } from "vitest";
import { changeCurrency } from "../actions";
import * as settingsService from "@/services/settings";

vi.mock("@/services/settings", () => ({ updateSettings: vi.fn() }));
vi.mock("@/lib/auth", () => ({ requireUserId: vi.fn(async () => "user-1") }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

describe("changeCurrency", () => {
  it("zapisuje walutę zalogowanego użytkownika", async () => {
    expect(await changeCurrency("EUR")).toEqual({ success: true });
    expect(settingsService.updateSettings).toHaveBeenCalledWith("user-1", "EUR");
  });

  it("zwraca komunikat przy błędzie", async () => {
    vi.mocked(settingsService.updateSettings).mockRejectedValue(new Error("db"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await changeCurrency("USD")).toEqual({
      success: false,
      error: "Wystąpił błąd podczas zmiany waluty",
    });
  });
});
