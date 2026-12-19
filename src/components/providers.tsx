"use client";

import { HeroUIProvider } from "@heroui/react";
import { ToastProvider } from "@heroui/toast";
import { ThemeProvider } from "next-themes";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <HeroUIProvider locale="pl-PL">
        <ToastProvider placement="bottom-center" />
        {children}
      </HeroUIProvider>
    </ThemeProvider>
  );
}
