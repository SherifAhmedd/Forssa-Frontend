import "./globals.css";

import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Poppins } from "next/font/google";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LayoutWrapper } from "@/components/layout/LayoutWrapper";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "Forssa",
  description: "Free education for everyone.",
  keywords: ["Forssa", "Education", "Courses"],
  authors: [{ name: "Forssa Team" }],
  openGraph: {
    title: "Forssa",
    description: "Free education for everyone.",
    siteName: "Forssa",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Forssa",
    description: "Free education for everyone.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#10B981" />
      </head>
      <body className={`${poppins.className} flex min-h-screen flex-col`} suppressHydrationWarning>
        <LayoutWrapper>
          <Navbar />
        </LayoutWrapper>
        <main className="flex-1">{children}</main>
        <LayoutWrapper>
          <Footer />
        </LayoutWrapper>
      </body>
    </html>
  );
}
