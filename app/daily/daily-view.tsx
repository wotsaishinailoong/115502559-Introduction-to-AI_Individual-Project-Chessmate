"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { taipeiDay } from "../../lib/rewards";
import AppHeader from "../app-header";
import { useRewards } from "../rewards-provider";
const DailyPuzzle = dynamic(() => import("./puzzle"), { ssr: false });

export default function DailyPage() {
  const { wallet } = useRewards();
  const daily = wallet?.daily;
  const day = daily?.day || taipeiDay();
  return (
    <div className="app-shell">
      <AppHeader />
      <main tabIndex={-1} id="main-content" className="rewards-page">
        <div className="page-heading">
          <div>
            <h1>每日任務</h1>
            <p>完成練習累積金幣，每日台北時間 00:00 重置。</p>
          </div>
        </div>
        <div className="wallet-summary">
          <div>
            <span>可用金幣</span>
            <strong>
              {wallet?.coins ?? "…"} <small>金幣</small>
            </strong>
          </div>
          <Link className="primary-button" href="/shop">
            逛逛造型商店 →
          </Link>
        </div>
        <p className="analysis-note">任務完成後自動發獎，不必另外領取。</p>
        <div id="puzzle"><DailyPuzzle key={day} day={day} /></div>
        <div className="daily-grid">
          <section className="session-card">
            <h2>每日簽到</h2>
            <p>今天第一次開啟棋伴，就能獲得獎勵。</p>
            <strong className="reward-value">＋20 金幣</strong>
            <p className="task-progress">
              {daily?.login ? "今日已領取" : "正在確認簽到…"}
            </p>
          </section>
          <section className="session-card">
            <h2>對弈暖身</h2>
            <p>
              今天完成 5
              次自己的落子，不同局可累積；悔棋重走同一局面不重複計次。每天可獲獎一次。
            </p>
            <strong className="reward-value">＋10 金幣</strong>
            <p className="task-progress">
              {daily?.play
                ? "今日已完成"
                : `今日 ${daily?.moves.length ?? 0} / 5 次落子`}
            </p>
            <Link href="/">前往對弈 →</Link>
          </section>
          <section className="session-card">
            <h2>復盤重走</h2>
            <p>
              完成一道重走評分，答錯也能獲獎。同題每天一次，每日最多 5
              題；只看提示不計入。
            </p>
            <strong className="reward-value">每題＋10 金幣</strong>
            <p className="task-progress">
              今日 {daily?.reviews.length ?? 0} / 5 題
            </p>
            <Link href="/review">前往復盤 →</Link>
          </section>
        </div>
        <section className="session-card coin-history">
          <h2>金幣紀錄</h2>
          {!wallet?.history.length ? (
            <p>完成任務後，這裡會留下你的足跡。</p>
          ) : (
            <ul>
              {wallet.history.map((record, i) => (
                <li key={i}>
                  <time>{record.day}</time>
                  <span>{record.label}</span>
                  <strong className={record.delta < 0 ? "coin-spent" : ""}>
                    {record.delta > 0 ? "＋" : ""}
                    {record.delta}
                  </strong>
                </li>
              ))}
            </ul>
          )}
        </section>
        <p className="analysis-note">
          金幣、物品與裝備保存在目前瀏覽器，沒有跨裝置同步；清除網站資料會移除它們。金幣僅供本站造型使用，沒有現金價值。
        </p>
      </main>
    </div>
  );
}
