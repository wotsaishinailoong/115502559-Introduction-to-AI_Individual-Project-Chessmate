import type { Metadata } from "next";
import "./globals.css";
import RewardsProvider from "./rewards-provider";
export const metadata: Metadata = {
  title: "棋伴 Chessmate",
  description: "與 AI 練棋，在每一局發現進步的機會。",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-Hant">
      <body>
        <RewardsProvider>{children}</RewardsProvider>
      </body>
    </html>
  );
}
