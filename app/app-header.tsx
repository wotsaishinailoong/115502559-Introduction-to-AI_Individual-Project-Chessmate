"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  CircleHelp,
  History,
  KeyRound,
  ShoppingBag,
  Swords,
} from "lucide-react";
import { useRewards } from "./rewards-provider";
import AppDialog from "./app-dialog";
const routes = [
  { href: "/", title: "對弈練習", icon: Swords },
  { href: "/review", title: "復盤教室", icon: BookOpen },
  { href: "/library", title: "我的複習", icon: History },
  { href: "/daily", title: "每日任務", icon: CalendarDays },
  { href: "/shop", title: "造型商店", icon: ShoppingBag },
  { href: "/settings", title: "AI 設定", icon: KeyRound },
];
export default function AppHeader({
  onHelp,
  dirty = false,
}: {
  onHelp?: () => void;
  dirty?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { wallet } = useRewards();
  const nav = useRef<HTMLElement>(null);
  const [leaving, setLeaving] = useState<string | null>(null);
  useEffect(() => {
    nav.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [pathname]);
  function follow(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (dirty && !e.ctrlKey && !e.metaKey && href !== pathname) {
      e.preventDefault();
      setLeaving(href);
    }
  }
  return (
    <>
      <a className="skip-link" href="#main-content">
        跳至主要內容
      </a>
      <header className="topbar">
        <Link
          className="brand"
          href="/"
          aria-label="棋伴首頁"
          onClick={(e) => follow(e, "/")}
        >
          <span className="brand-icon" aria-hidden="true">
            ♞
          </span>
          <strong>
            棋伴<span>Chessmate</span>
          </strong>
        </Link>
        <nav ref={nav} aria-label="主要導覽">
          {routes.map(({ href, title, icon: Icon }) => (
            <Link
              key={href}
              href={
                href === "/review" && pathname === "/"
                  ? "/review?current=1"
                  : href
              }
              aria-current={pathname === href ? "page" : undefined}
              className={pathname === href ? "nav-active" : ""}
              onClick={(e) => follow(e, href)}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{title}</span>
            </Link>
          ))}
        </nav>
        <div className="header-tools">
          <Link
            className="coin-balance"
            href="/daily"
            aria-label="金幣餘額"
            aria-description={
              wallet ? `目前 ${wallet.coins} 金幣` : "正在讀取金幣餘額"
            }
            onClick={(e) => follow(e, "/daily")}
          >
            <span aria-hidden="true">◈</span> {wallet?.coins ?? "…"} 金幣
          </Link>
          {onHelp && (
            <button
              className="help-button"
              aria-label="使用指南"
              title="使用指南"
              onClick={onHelp}
            >
              <CircleHelp size={19} />
            </button>
          )}
        </div>
      </header>
      {leaving && (
        <AppDialog titleId="leave-title" onClose={() => setLeaving(null)}>
          <h2 id="leave-title">離開金鑰設定？</h2>
          <p>尚未暫存的金鑰不會保留。你可以先完成連線，或放棄這次輸入。</p>
          <button
            className="primary-button"
            autoFocus
            onClick={() => setLeaving(null)}
          >
            繼續設定
          </button>
          <button
            className="resign-button"
            onClick={() => {
              const href = leaving;
              setLeaving(null);
              router.push(href);
            }}
          >
            放棄輸入並離開
          </button>
        </AppDialog>
      )}
    </>
  );
}
