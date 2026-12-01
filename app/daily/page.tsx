import type { Metadata } from "next";
import View from "./daily-view";
export const metadata: Metadata = { title: "每日任務｜棋伴 Chessmate" };
export default function Page() {
  return <View />;
}
