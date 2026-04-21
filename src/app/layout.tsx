import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "GGV PYQ Hub — Previous Year Question Papers | Guru Ghasidas Vishwavidyalaya",
  description:
    "Browse, filter, and download Previous Year Question papers for Guru Ghasidas Vishwavidyalaya (GGV). End semester exams and class test papers across all departments.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${inter.variable} font-sans min-h-screen bg-canvas text-slate-800 antialiased`}>
        {children}
      </body>
    </html>
  );
}
