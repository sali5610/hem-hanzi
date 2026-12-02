import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hẻm Hanzi",
  description: "Luyện nhớ chữ Hán",
  icons: {
    icon: "/favicon.svg?v=hanzi-tile",
    shortcut: "/favicon.svg?v=hanzi-tile",
    apple: "/apple-touch-icon.png?v=full-bleed",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="antialiased">{children}</body>
    </html>
  );
}
