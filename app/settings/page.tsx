import type { Metadata } from "next";
export const metadata: Metadata = { title: "AI 設定｜棋伴 Chessmate" };
import Settings from "./settings";
export default function SettingsPage() {
  return <Settings />;
}
