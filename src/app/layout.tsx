import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tijarat — AI-Powered Market Viability Agent",
  description:
    "Evidence-backed market research, competitor intelligence, and demand validation for first-time entrepreneurs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
