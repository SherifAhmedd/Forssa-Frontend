import "./globals.css";

import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Poppins } from "next/font/google";

// TODO: Create these components
// import { Navbar } from "@/components/layout/Navbar";
// import { Footer } from "@/components/layout/Footer";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "Forssa",
  description: "Forssa - Modern web application",
  keywords: ["Forssa", "Web App"],
  authors: [{ name: "Forssa Team" }],
  openGraph: {
    title: "Forssa",
    description: "Forssa - Modern web application",
    siteName: "Forssa",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Forssa",
    description: "Forssa - Modern web application",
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
        <meta name="theme-color" content="#2F80ED" />
      </head>
      <body className={`${poppins.className} flex min-h-screen flex-col`} suppressHydrationWarning>
        {/* <Navbar /> */}
        <main className="flex-1">{children}</main>
        {/* <Footer /> */}
      </body>
    </html>
  );
}
