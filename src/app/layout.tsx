import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ToastProvider } from "@/components/Toast";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

export const metadata: Metadata = {
  title: "GGV PYQ Hub — Previous Year Question Papers | Guru Ghasidas Vishwavidyalaya",
  description:
    "Browse, filter, and download Previous Year Question papers for Guru Ghasidas Vishwavidyalaya (GGV). End semester exams and class test papers across all departments.",
  keywords: [
    "GGV", "Guru Ghasidas Vishwavidyalaya", "previous year questions",
    "PYQ", "question papers", "end semester", "class test",
    "BCA", "B.Tech", "M.Tech", "MCA", "B.Sc", "M.Sc",
  ],
  openGraph: {
    title: "GGV PYQ Hub — Previous Year Question Papers",
    description: "Browse, filter, and download PYQ papers for Guru Ghasidas Vishwavidyalaya across all departments.",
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
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body suppressHydrationWarning className="font-sans min-h-screen bg-canvas text-slate-800 antialiased">
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
