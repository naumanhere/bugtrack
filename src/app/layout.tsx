import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
import Script from "next/script";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: {
    default: "Bugtrack",
    template: "%s | Bugtrack",
  },
  description: "An AI-powered software development and bug tracking platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)} suppressHydrationWarning>
      <head>
        <Script id="theme-initializer" strategy="beforeInteractive">
          {`try{const t=localStorage.getItem('bugtrack-theme');if(t==='dark')document.documentElement.classList.add('dark')}catch{}`}
        </Script>
      </head>
      <body>{children}</body>
    </html>
  );
}
