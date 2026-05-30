import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Salary Tax Calculator 2083/84 | FY 2026/27",
  description: "Calculate your Nepal income tax for FY 2083/84 (2026/27) with new tax slabs. Includes SSF, CIT deductions and interactive charts.",
  keywords: "Nepal tax calculator, 2083/84, income tax Nepal, TDS calculator, SSF, CIT, tax slab",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}