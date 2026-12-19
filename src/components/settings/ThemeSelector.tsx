"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Tab, Tabs } from "@heroui/react";

const THEMES = [
  { value: "light", label: "Jasny" },
  { value: "dark", label: "Ciemny" },
  { value: "system", label: "Systemowy" },
];

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <Tabs
      aria-label="Motyw"
      size="sm"
      isDisabled={!mounted}
      selectedKey={mounted ? (theme ?? "system") : "system"}
      onSelectionChange={(key) => setTheme(String(key))}
    >
      {THEMES.map((t) => (
        <Tab key={t.value} title={t.label} />
      ))}
    </Tabs>
  );
}
