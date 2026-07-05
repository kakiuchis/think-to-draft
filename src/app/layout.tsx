import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Think to Draft",
  description: "考えを構成へ。AIと回すサイクルエディター",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full">
      <body className="h-full">{children}</body>
    </html>
  );
}
