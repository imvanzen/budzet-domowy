"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/login/actions";

const LINKS = [
  { href: "/", label: "Przegląd" },
  { href: "/transactions", label: "Transakcje" },
  { href: "/budgets", label: "Budżety" },
  { href: "/categories", label: "Kategorie" },
  { href: "/settings", label: "Ustawienia" },
];

export function Navbar() {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/register";

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 bg-background/80 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-8 gap-y-2 px-6 py-4">
        <Link href="/" className="text-sm font-semibold tracking-tight">
          Budżet Domowy
        </Link>
        {!isAuthPage && (
          <>
            <nav className="order-last -mx-2 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
              {LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className="rounded-md px-2 py-1 text-sm whitespace-nowrap text-default-500 transition-colors hover:text-foreground aria-[current=page]:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <form action={logout} className="ml-auto">
              <button
                type="submit"
                className="text-sm text-default-500 transition-colors hover:text-foreground"
              >
                Wyloguj
              </button>
            </form>
          </>
        )}
      </div>
    </header>
  );
}
