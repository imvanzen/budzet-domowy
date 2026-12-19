import { describe, it, expect, vi, beforeEach } from "vitest";
import { login, register } from "../actions";
import * as usersService from "@/services/users";
import * as auth from "@/lib/auth";

vi.mock("@/services/users", () => ({ createUser: vi.fn(), verifyUser: vi.fn() }));
vi.mock("@/lib/auth", () => ({ startSession: vi.fn(), endSession: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

const form = (email: string, password: string) => {
  const f = new FormData();
  f.set("email", email);
  f.set("password", password);
  return f;
};

beforeEach(() => vi.clearAllMocks());

describe("login", () => {
  it("zwraca ten sam komunikat dla błędnego hasła i nieistniejącego konta", async () => {
    vi.mocked(usersService.verifyUser).mockResolvedValue(null);
    expect(await login({}, form("a@b.pl", "zle"))).toEqual({
      error: "Nieprawidłowy e-mail lub hasło",
    });
    expect(auth.startSession).not.toHaveBeenCalled();
  });

  it("rozpoczyna sesję i przekierowuje po poprawnym logowaniu", async () => {
    vi.mocked(usersService.verifyUser).mockResolvedValue({ id: "u-1" } as never);
    await expect(login({}, form("a@b.pl", "tajnehaslo"))).rejects.toThrow("NEXT_REDIRECT");
    expect(auth.startSession).toHaveBeenCalledWith("u-1");
  });
});

describe("register", () => {
  it("wymaga poprawnego adresu i hasła o długości co najmniej 8 znaków", async () => {
    expect(await register({}, form("zly-adres", "tajnehaslo"))).toEqual({
      error: "Podaj poprawny adres e-mail",
    });
    expect(await register({}, form("a@b.pl", "krotkie"))).toEqual({
      error: "Hasło musi mieć co najmniej 8 znaków",
    });
    expect(usersService.createUser).not.toHaveBeenCalled();
  });

  it("zgłasza zajęty adres e-mail", async () => {
    vi.mocked(usersService.createUser).mockRejectedValue({ code: "23505" });
    expect(await register({}, form("a@b.pl", "tajnehaslo"))).toEqual({
      error: "Konto o tym adresie już istnieje",
    });
  });
});
