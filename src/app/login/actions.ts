"use server";

import { redirect } from "next/navigation";
import { createUser, verifyUser } from "@/services/users";
import { startSession, endSession } from "@/lib/auth";

export type AuthState = { error?: string };

const EMAIL_RE = /^\S+@\S+\.\S+$/;

export async function login(_: AuthState, form: FormData): Promise<AuthState> {
  const user = await verifyUser(
    String(form.get("email") ?? ""),
    String(form.get("password") ?? ""),
  );
  // Ten sam komunikat dla nieistniejącego konta i błędnego hasła
  if (!user) return { error: "Nieprawidłowy e-mail lub hasło" };
  await startSession(user.id);
  redirect("/");
}

export async function register(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") ?? "");
  const password = String(form.get("password") ?? "");
  if (!EMAIL_RE.test(email)) return { error: "Podaj poprawny adres e-mail" };
  if (password.length < 8) return { error: "Hasło musi mieć co najmniej 8 znaków" };
  try {
    const user = await createUser(email, password);
    await startSession(user.id);
  } catch (e) {
    const code =
      (e as { code?: string; cause?: { code?: string } }).code ??
      (e as { cause?: { code?: string } }).cause?.code;
    if (code === "23505") return { error: "Konto o tym adresie już istnieje" };
    throw e;
  }
  redirect("/");
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/login");
}
