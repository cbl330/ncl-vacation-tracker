import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { Nav } from "@/components/Nav";
import "./globals.css";

export const dynamic = "force-dynamic";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NCL Vacation Tracker",
  description: "Shared vacation expenses, settlements, budgets, and savings for Liz and Bryce.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full bg-cream text-ink">
        <Nav />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-8">{children}</main>
      </body>
    </html>
  );
}
