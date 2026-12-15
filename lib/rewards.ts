export const REWARDS_KEY = 'chessmate.rewards.v1';
export const DAILY_LOGIN = 20;
export const PRACTICE_COINS = 10;
export const DAILY_REVIEW_LIMIT = 5;
export type ItemKind = 'w' | 'b' | 'background';
export const catalog = [
  { id: 'w:classic', kind: 'w', name: '經典白棋', style: 'classic', price: 0 },
  { id: 'w:jade', kind: 'w', name: '翡翠白棋', style: 'jade', price: 40 },
  { id: 'w:gold', kind: 'w', name: '晨曦金棋・白方', style: 'gold', price: 80 },
  { id: 'w:pixel', kind: 'w', name: '像素騎士・白方', style: 'pixel', price: 20 },
  { id: 'w:sakura', kind: 'w', name: '櫻花物語・白方', style: 'sakura', price: 40 },
  { id: 'w:ice', kind: 'w', name: '冰晶王冠・白方', style: 'ice', price: 60 },
  { id: 'b:classic', kind: 'b', name: '經典黑棋', style: 'classic', price: 0 },
  { id: 'b:obsidian', kind: 'b', name: '曜石黑棋', style: 'obsidian', price: 40 },
  { id: 'b:gold', kind: 'b', name: '暮光金棋・黑方', style: 'gold', price: 80 },
  { id: 'b:pixel', kind: 'b', name: '像素騎士・黑方', style: 'pixel', price: 20 },
  { id: 'b:sakura', kind: 'b', name: '櫻花物語・黑方', style: 'sakura', price: 40 },
  { id: 'b:ice', kind: 'b', name: '冰晶王冠・黑方', style: 'ice', price: 60 },
  { id: 'bg:classic', kind: 'background', name: '經典暖白', style: 'classic', price: 0 },
  { id: 'bg:forest', kind: 'background', name: '森林晨光', style: 'forest', price: 60 },
  { id: 'bg:night', kind: 'background', name: '星空夜色', style: 'night', price: 60 },
  { id: 'bg:pixel', kind: 'background', name: '像素草原', style: 'pixel', price: 20 },
  { id: 'bg:sakura', kind: 'background', name: '春櫻花雨', style: 'sakura', price: 40 },
  { id: 'bg:ice', kind: 'background', name: '冰川稜鏡', style: 'ice', price: 60 },
] as const;
export type Wallet = { version: 1; coins: number; owned: string[]; equipped: Record<ItemKind, string>; daily: { day: string; login: boolean; play: boolean; puzzle?: boolean; moves: string[]; reviews: string[] }; history: { day: string; label: string; delta: number }[] };
export type RewardAction = { type: 'visit' } | { type: 'puzzle'; day: string } | { type: 'practice'; kind: 'review'; id: string } | { type: 'play-move'; id: string } | { type: 'buy' | 'equip'; id: string };
export const emptyWallet = (): Wallet => ({ version: 1, coins: 0, owned: ['w:classic', 'b:classic', 'bg:classic'], equipped: { w: 'w:classic', b: 'b:classic', background: 'bg:classic' }, daily: { day: '', login: false, play: false, moves: [], reviews: [] }, history: [] });
export const taipeiDay = (now = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
const dayValid = (v: unknown) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
const integer = (v: unknown) => Number.isSafeInteger(v) && (v as number) >= 0 && (v as number) <= 1_000_000_000;
const invalid = () => new Error('金幣或造型紀錄無法讀取，原資料已保留；請先確認瀏覽器儲存資料。');
export function parseWallet(raw: string): Wallet {
  try {
    if (raw.length > 100000) throw invalid();
    const w = JSON.parse(raw);
    if (w?.version !== 1 || !integer(w.coins) || !Array.isArray(w.owned) || w.owned.length > catalog.length || new Set(w.owned).size !== w.owned.length || !w.owned.every((id: unknown) => catalog.some(item => item.id === id))) throw invalid();
    for (const kind of ['w', 'b', 'background'] as const) if (!catalog.some(item => item.id === w.equipped?.[kind] && item.kind === kind) || !w.owned.includes(w.equipped[kind])) throw invalid();
    if (!['w:classic', 'b:classic', 'bg:classic'].every(id => w.owned.includes(id))) throw invalid();
    const d = w.daily;
    if (!d || !(d.day === '' || dayValid(d.day)) || typeof d.login !== 'boolean' || typeof d.play !== 'boolean' || (d.puzzle !== undefined && typeof d.puzzle !== 'boolean') || !Array.isArray(d.moves) || d.moves.length > 5 || new Set(d.moves).size !== d.moves.length || !d.moves.every((id: unknown) => typeof id === 'string' && id.length > 0 && id.length <= 200) || d.play !== (d.moves.length === 5) || !Array.isArray(d.reviews) || d.reviews.length > DAILY_REVIEW_LIMIT || new Set(d.reviews).size !== d.reviews.length || !d.reviews.every((id: unknown) => typeof id === 'string' && id.length > 0 && id.length <= 10000)) throw invalid();
    if (!Array.isArray(w.history) || w.history.length > 20 || !w.history.every((h: { day?: unknown; label?: unknown; delta?: unknown }) => h && dayValid(h.day) && typeof h.label === 'string' && h.label.length <= 60 && Number.isInteger(h.delta) && Math.abs(h.delta as number) <= 1000)) throw invalid();
    return { version: 1, coins: w.coins, owned: w.owned, equipped: { w: w.equipped.w, b: w.equipped.b, background: w.equipped.background }, daily: { day: d.day, login: d.login, play: d.play, puzzle: d.puzzle, moves: d.moves, reviews: d.reviews }, history: w.history.map((h: Wallet['history'][number]) => ({ day: h.day, label: h.label, delta: h.delta })) };
  } catch { throw invalid(); }
}
export function rewardTransition(state: Wallet, action: RewardAction, now = Date.now()): { wallet: Wallet; message: string } {
  const w = structuredClone(state), day = taipeiDay(now); let message = '';
  if (day < w.daily.day) throw new Error('裝置日期早於已保存紀錄，請確認日期與時間。');
  if (day !== w.daily.day) w.daily = { day, login: false, play: false, moves: [], reviews: [] };
  const credit = (amount: number, label: string) => {
    if (w.coins + amount > 1_000_000_000) throw new Error('金幣已達儲存上限。');
    w.coins += amount; w.history = [{ day, label, delta: amount }, ...w.history].slice(0, 20); message = `${label} ＋${amount} 金幣`;
  };
  if (!w.daily.login) { w.daily.login = true; credit(DAILY_LOGIN, '每日簽到'); }
  if (action.type === 'puzzle' && action.day === day && !w.daily.puzzle) {
    w.daily.puzzle = true;
    credit(PRACTICE_COINS, '完成今日一題');
  }
  if (action.type === 'play-move' && !w.daily.play) {
    if (!action.id || action.id.length > 200) throw new Error('落子識別資料不正確。');
    if (!w.daily.moves.includes(action.id)) w.daily.moves.push(action.id);
    if (w.daily.moves.length === 5) { w.daily.play = true; credit(PRACTICE_COINS, '完成對弈練習'); }
  }
  if (action.type === 'practice') {
    if (action.kind === 'review') {
      if (!action.id || action.id.length > 10000) throw new Error('練習識別資料不正確。');
      if (w.daily.reviews.length < DAILY_REVIEW_LIMIT && !w.daily.reviews.includes(action.id)) { w.daily.reviews.push(action.id); credit(PRACTICE_COINS, '完成復盤重走'); }
    }
  }
  if (action.type === 'buy' || action.type === 'equip') {
    const item = catalog.find(item => item.id === action.id);
    if (!item) throw new Error('找不到這個商品。');
    if (action.type === 'buy') {
      if (w.owned.includes(item.id)) throw new Error('你已擁有這個商品，不需要重複購買。');
      if (w.coins < item.price) throw new Error('金幣不足，先完成每日練習再回來吧。');
      w.coins -= item.price; w.owned.push(item.id); w.history = [{ day, label: `購買${item.name}`, delta: -item.price }, ...w.history].slice(0, 20); message = `已購買${item.name}，可立即裝備。`;
    } else {
      if (!w.owned.includes(item.id)) throw new Error('請先購買這個商品。');
      w.equipped[item.kind] = item.id; message = `已裝備${item.name}`;
    }
  }
  return { wallet: w, message };
}
type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;
export function readWallet(storage: StorageLike): Wallet { const raw = storage.getItem(REWARDS_KEY); return raw === null ? emptyWallet() : parseWallet(raw); }
export function commitReward(storage: StorageLike, action: RewardAction, now = Date.now()) {
  const before = readWallet(storage); const result = rewardTransition(before, action, now);
  if (JSON.stringify(before) !== JSON.stringify(result.wallet)) storage.setItem(REWARDS_KEY, JSON.stringify(result.wallet));
  return result;
}
