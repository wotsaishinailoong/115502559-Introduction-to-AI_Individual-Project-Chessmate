"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  catalog,
  commitReward,
  readWallet,
  REWARDS_KEY,
  type RewardAction,
  type Wallet,
} from "../lib/rewards";
const Context = createContext<{
  wallet: Wallet | null;
  error: string;
  act: (action: RewardAction) => Promise<void>;
}>({ wallet: null, error: "", act: async () => {} });
export const useRewards = () => useContext(Context);
export default function RewardsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const act = useCallback(async (action: RewardAction) => {
    const perform = () => {
      try {
        const result = commitReward(localStorage, action);
        setWallet(result.wallet);
        setError("");
        if (result.message) setNotice(result.message);
      } catch (e) {
        setError(
          e instanceof Error
            ? e.message
            : "瀏覽器無法保存金幣，這次變更未完成。",
        );
      }
    };
    if (navigator.locks)
      await navigator.locks.request("chessmate-rewards", perform);
    else perform();
  }, []);
  useEffect(() => {
    void act({ type: "visit" });
    const refresh = () => {
      if (document.visibilityState === "visible") void act({ type: "visit" });
    };
    const sync = (e: StorageEvent) => {
      if (e.key === REWARDS_KEY || e.key === null) {
        try {
          setWallet(readWallet(localStorage));
          setError("");
        } catch {
          setError("金幣資料無法讀取，原資料已保留。");
        }
      }
    };
    const timer = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("storage", sync);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("storage", sync);
    };
  }, [act]);
  useEffect(() => {
    if (notice) {
      const timer = setTimeout(() => setNotice(""), 6000);
      return () => clearTimeout(timer);
    }
  }, [notice]);
  const background =
    catalog.find((item) => item.id === wallet?.equipped.background)?.style ??
    "classic";
  return (
    <Context.Provider value={{ wallet, error, act }}>
      <div className="cosmetic-shell" data-background={background}>
        {notice && (
          <div className="reward-notice" aria-live="polite">
            {notice}
            <button aria-label="關閉獎勵通知" onClick={() => setNotice("")}>
              ×
            </button>
          </div>
        )}
        {error && (
          <div className="reward-error" role="alert">
            {error}
          </div>
        )}
        {children}
      </div>
    </Context.Provider>
  );
}
