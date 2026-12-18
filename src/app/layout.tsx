import "./layers.css";
import "./globals.css";
import "katex/dist/katex.min.css";

import type { Metadata, Viewport } from "next";
import { AppProviders } from "@/components/AppProviders";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ee" },
    { media: "(prefers-color-scheme: dark)", color: "#161513" },
  ],
};

export const metadata: Metadata = {
  title: "GGV PYQ Hub — Previous Year Question Papers | Guru Ghasidas Vishwavidyalaya",
  description:
    "Browse, filter, and download Previous Year Question papers for Guru Ghasidas Vishwavidyalaya (GGV). End semester exams and class test papers across all departments.",
  keywords: [
    "GGV",
    "Guru Ghasidas Vishwavidyalaya",
    "previous year questions",
    "PYQ",
    "question papers",
    "end semester",
    "class test",
    "BCA",
    "B.Tech",
    "M.Tech",
    "MCA",
    "B.Sc",
    "M.Sc",
  ],
  openGraph: {
    title: "GGV PYQ Hub — Previous Year Question Papers",
    description:
      "Browse, filter, and download PYQ papers for Guru Ghasidas Vishwavidyalaya across all departments.",
    type: "website",
    locale: "en_IN",
    siteName: "GGV PYQ Hub",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
