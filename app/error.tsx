"use client";
import { useEffect } from "react";
import AppHeader from "./app-header";
export default function ErrorPage({ reset }: { reset: () => void }) {
  useEffect(() => {
    document.title = "頁面載入失敗｜棋伴 Chessmate";
  }, []);
  return (
    <div className="app-shell">
      <AppHeader />
      <main tabIndex={-1} id="main-content">
        <div className="page-heading">
          <h1>暫時無法顯示頁面</h1>
        </div>
        <section className="library-empty">
          <p>請重試載入，或從導覽列開啟其他功能。</p>
          <button className="primary-button" onClick={reset}>
            重新載入
          </button>
        </section>
      </main>
    </div>
  );
}
