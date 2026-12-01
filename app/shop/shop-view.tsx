"use client";
import Link from "next/link";
import { useState } from "react";
import { defaultPieces } from "react-chessboard";
import { catalog, type ItemKind } from "../../lib/rewards";
import { SkinPiece } from "../cosmetics";
import { useRewards } from "../rewards-provider";
import AppHeader from "../app-header";
export default function ShopPage() {
  const { wallet, act } = useRewards();
  const [busy, setBusy] = useState(false);
  async function choose(type: "buy" | "equip", id: string) {
    if (busy) return;
    setBusy(true);
    try {
      await act({ type, id });
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="app-shell">
      <AppHeader />
      <main tabIndex={-1} id="main-content" className="rewards-page">
        <div className="page-heading">
          <div>
            <h1>造型商店</h1>
            <p>黑白棋子分開收藏，造型與背景可隨時切換。</p>
          </div>
        </div>
        <div className="shop-toolbar">
          <p>購買後按「裝備」，即可套用至棋盤。</p>
          <Link href="/daily">賺取金幣 →</Link>
        </div>
        {(["w", "b", "background"] as ItemKind[]).map((kind) => (
          <section className="shop-section" key={kind}>
            <h2>
              {kind === "w"
                ? "白方棋子造型"
                : kind === "b"
                  ? "黑方棋子造型"
                  : "特製背景"}
            </h2>
            <div className="shop-grid">
              {catalog
                .filter((item) => item.kind === kind)
                .map((item) => {
                  const owned = !!wallet?.owned.includes(item.id),
                    equipped = wallet?.equipped[kind] === item.id;
                  return (
                    <article
                      className={
                        "shop-item " + (equipped ? "item-equipped" : "")
                      }
                      key={item.id}
                      aria-label={item.name}
                    >
                      {kind === "background" ? (
                        <div
                          className="background-preview"
                          data-theme={item.style}
                        >
                          <span>♞</span>
                          <span>CHESSMATE</span>
                        </div>
                      ) : (
                        <div className="piece-preview">
                          {["Q", "N", "P"].map((piece) => {
                            const type = kind + piece,
                              Classic = defaultPieces[type];
                            return (
                              <div key={piece}>
                                {item.style === "classic" ? (
                                  <Classic />
                                ) : (
                                  <SkinPiece type={type} skin={item.id} />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                      <h3>{item.name}</h3>
                      <p>
                        {item.price === 0 ? "免費基本款" : `${item.price} 金幣`}
                        {owned && item.price > 0 ? " · 已擁有" : ""}
                      </p>
                      <button
                        disabled={
                          !wallet ||
                          busy ||
                          equipped ||
                          (!owned && wallet.coins < item.price)
                        }
                        onClick={() =>
                          void choose(owned ? "equip" : "buy", item.id)
                        }
                      >
                        {equipped
                          ? "使用中"
                          : owned
                            ? "裝備"
                            : wallet && wallet.coins < item.price
                              ? `金幣不足（需 ${item.price}）`
                              : `購買 · ${item.price} 金幣`}
                      </button>
                    </article>
                  );
                })}
            </div>
          </section>
        ))}
        <p className="analysis-note">
          造型會套用至對弈及復盤棋盤；白方與黑方各保留一套裝備，背景套用整個網站。商品只有外觀差異，不影響走法、AI
          強度或評分。
        </p>
        <p className="analysis-note">
          金幣與商品儲存在目前瀏覽器；尚未提供帳號同步。此商店不收取真實金錢。
        </p>
      </main>
    </div>
  );
}
