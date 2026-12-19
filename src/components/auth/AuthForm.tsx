"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { login, register, type AuthState } from "@/app/login/actions";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isLogin = mode === "login";
  const [state, action, pending] = useActionState<AuthState, FormData>(
    isLogin ? login : register,
    {},
  );

  return (
    <div className="mx-auto max-w-sm space-y-8 px-6 pt-24">
      <div className="space-y-1">
        <h1 className="text-2xl font-medium tracking-tight">
          {isLogin ? "Zaloguj się" : "Załóż konto"}
        </h1>
        <p className="text-sm text-default-400">
          {isLogin ? "Wróć do swojego budżetu." : "Zacznij planować domowe finanse."}
        </p>
      </div>
      <form action={action} className="space-y-4">
        <Input name="email" type="email" label="E-mail" isRequired autoComplete="email" />
        <Input
          name="password"
          type="password"
          label="Hasło"
          isRequired
          autoComplete={isLogin ? "current-password" : "new-password"}
          description={isLogin ? undefined : "Co najmniej 8 znaków"}
        />
        {state.error && (
          <p role="alert" className="text-sm text-danger">
            {state.error}
          </p>
        )}
        <Button type="submit" color="primary" className="w-full" isLoading={pending}>
          {isLogin ? "Zaloguj się" : "Załóż konto"}
        </Button>
      </form>
      <p className="text-sm text-default-400">
        {isLogin ? "Nie masz konta? " : "Masz już konto? "}
        <Link
          href={isLogin ? "/register" : "/login"}
          className="text-foreground underline-offset-4 hover:underline"
        >
          {isLogin ? "Zarejestruj się" : "Zaloguj się"}
        </Link>
      </p>
    </div>
  );
}
