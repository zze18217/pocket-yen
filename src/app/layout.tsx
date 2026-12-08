import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/app/globals.css";
import { PreferencesProvider } from "@/components/PreferencesProvider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pocket Yen",
  description: "毎日の支出を、自分のペースで。Pocket Yen — シンプルな家計簿。",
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
