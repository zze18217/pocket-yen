import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/app/globals.css";
import { PreferencesProvider } from "@/components/PreferencesProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Penny Pocket",
  description:
    "毎日の支出を、自分のペースで。Penny Pocket — シンプルな家計簿。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className={inter.className}>
        <PreferencesProvider>{children}</PreferencesProvider>
      </body>
    </html>
  );
}
