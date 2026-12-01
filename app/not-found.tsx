import type { Metadata } from "next";
export const metadata: Metadata = { title: "找不到頁面｜棋伴 Chessmate" };
import Link from "next/link";
import AppHeader from "./app-header";
export default function NotFound() {
  return (
    <div className="app-shell">
      <AppHeader />
      <main tabIndex={-1} id="main-content">
        <div className="page-heading">
          <h1>找不到這個頁面</h1>
        </div>
        <section className="library-empty">
          <p>頁面可能已移動，請從導覽列選擇要使用的功能。</p>
          <Link className="primary-button" href="/">
            回到對弈練習
          </Link>
        </section>
      </main>
    </div>
  );
}
