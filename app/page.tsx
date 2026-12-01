import type { Metadata } from "next";
import View from "./play-view";
export const metadata: Metadata = { title: "對弈練習｜棋伴 Chessmate" };
export default function Page() {
  return <View />;
}
