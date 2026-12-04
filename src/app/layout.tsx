import type { Metadata } from "next";
import "./globals.css";
import { Geist } from "next/font/google";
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
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <head><script dangerouslySetInnerHTML={{ __html: `try{const t=localStorage.getItem('bugtrack-theme');if(t==='dark')document.documentElement.classList.add('dark')}catch{}` }} /></head>
      <body>{children}</body>
    </html>
  );
}
