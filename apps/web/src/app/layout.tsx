import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Performance optimization: use display swap to prevent FOUT
const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "ReelForge AI - AI-Powered Video Reel Generation",
  description: "Transform your videos into viral social media reels with AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
