"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { HiWallet } from "react-icons/hi2";
import { login, register, type AuthState } from "@/app/login/actions";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isLogin = mode === "login";
  const [state, action, pending] = useActionState<AuthState, FormData>(
    isLogin ? login : register,
    {},
  );

  return (
    <div className="container mx-auto flex max-w-md flex-col p-6 pt-16">
      <Card>
        <CardHeader className="flex items-center gap-2">
          <HiWallet className="text-2xl text-primary" aria-hidden />
          <h1 className="text-2xl font-bold">{isLogin ? "Logowanie" : "Nowe konto"}</h1>
        </CardHeader>
        <CardBody>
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
          <p className="mt-4 text-center text-sm">
            {isLogin ? (
              <>
                Nie masz konta? <Link href="/register" className="text-primary">Zarejestruj się</Link>
              </>
            ) : (
              <>
                Masz już konto? <Link href="/login" className="text-primary">Zaloguj się</Link>
              </>
            )}
          </p>
        </CardBody>
      </Card>
    </div>
  );
}
