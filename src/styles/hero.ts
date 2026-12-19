import { heroui } from "@heroui/react";

export default heroui({
  layout: {
    radius: { small: "6px", medium: "8px", large: "10px" },
    borderWidth: { small: "1px", medium: "1px", large: "1px" },
    boxShadow: {
      small: "none",
      medium: "0 4px 16px rgb(0 0 0 / 0.06)",
      large: "0 8px 30px rgb(0 0 0 / 0.08)",
    },
    disabledOpacity: "0.4",
  },
  themes: {
    light: {
      colors: {
        background: "#fafafa",
        foreground: "#18181b",
        content1: "#ffffff",
        divider: "rgba(24, 24, 27, 0.08)",
        focus: "#a1a1aa",
        primary: { DEFAULT: "#18181b", foreground: "#fafafa" },
        success: { DEFAULT: "#15803d", foreground: "#ffffff" },
        danger: { DEFAULT: "#dc2626", foreground: "#ffffff" },
        warning: { DEFAULT: "#b45309", foreground: "#ffffff" },
      },
    },
    dark: {
      colors: {
        background: "#0c0c0d",
        foreground: "#ececee",
        content1: "#151517",
        divider: "rgba(236, 236, 238, 0.08)",
        focus: "#52525b",
        primary: { DEFAULT: "#ececee", foreground: "#0c0c0d" },
        success: { DEFAULT: "#4ade80", foreground: "#0c0c0d" },
        danger: { DEFAULT: "#f87171", foreground: "#0c0c0d" },
        warning: { DEFAULT: "#fbbf24", foreground: "#0c0c0d" },
      },
    },
  },
});
