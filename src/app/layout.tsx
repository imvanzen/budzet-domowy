import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/styles/globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/layout/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Budżet Domowy",
  description: "System zarządzania budżetem domowym",
  applicationName: "Budżet domowy",
  // Tryb aplikacji po dodaniu do ekranu początkowego w Safari (iOS)
  appleWebApp: {
    capable: true,
    title: "Budżet",
    // Treść wchodzi pod pasek stanu — odstępy zapewniają env(safe-area-inset-*)
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  // Kolor paska przeglądarki zgodny z tłem motywu (src/styles/hero.ts)
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0c0d" },
  ],
  // Pełny ekran na iPhonie z notchem; odstępy w globals.css i Navbar
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} bg-background font-sans text-foreground antialiased`}
      >
        <Providers>
          <Navbar />
          <main className="pb-[env(safe-area-inset-bottom)]">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
