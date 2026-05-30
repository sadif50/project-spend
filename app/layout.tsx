import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";

import { AppProviders } from "@/app/providers";

import "./globals.css";

const fontSans = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
});

const fontDisplay = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL ?? "https://projectspend.app"),
  title: {
    template: "%s | ProjectSpend",
    default: "ProjectSpend — Workspace-native Expense Tracking",
  },
  description:
    "Track income and expenses, control budgets, automate recurring entries, and export decision-ready reports — all from one professional dashboard.",
  keywords: [
    "expense tracking",
    "project budgeting",
    "spend management",
    "financial dashboard",
    "budget control",
    "recurring expenses",
    "workspace finance",
    "analytics",
  ],
  authors: [{ name: "ProjectSpend" }],
  creator: "ProjectSpend",
  publisher: "ProjectSpend",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "ProjectSpend",
    title: "ProjectSpend — Workspace-native Expense Tracking",
    description:
      "Track income and expenses, control budgets, automate recurring entries, and export decision-ready reports.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "ProjectSpend — financial dashboard",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ProjectSpend — Workspace-native Expense Tracking",
    description:
      "Track income and expenses, control budgets, automate recurring entries, and export decision-ready reports.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${fontSans.variable} ${fontDisplay.variable} h-full`}>
      <body className="min-h-full font-sans antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
