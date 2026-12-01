import { test, expect } from "@playwright/test";
import { emptyWallet, rewardTransition, REWARDS_KEY } from "../../lib/rewards";
const routes = [
  ["/", "對弈練習"],
  ["/review", "復盤教室"],
  ["/library", "我的複習"],
  ["/daily", "每日任務"],
  ["/shop", "造型商店"],
  ["/settings", "AI 設定"],
];

test("all routes share one clear navigation and heading, with a board-first desktop layout", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  for (const [path, title] of routes) {
    await page.goto(path);
    await expect(
      page.getByRole("heading", { level: 1, name: title, exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.locator("header.topbar")).toHaveCount(1);
    await expect(
      page.getByRole("navigation", { name: "主要導覽" }).getByRole("link"),
    ).toHaveCount(6);
    await expect(
      page
        .getByRole("navigation", { name: "主要導覽" })
        .locator("[aria-current=page]"),
    ).toHaveText(title);
    await expect(page).toHaveTitle(`${title}｜棋伴 Chessmate`);
    await expect(
      page.locator(".eyebrow,.section-label,.reward-ribbon,footer"),
    ).toHaveCount(0);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.goto("/");
  await page.locator("[data-square=e2]").waitFor();
  expect((await page.locator(".board-frame").boundingBox())!.y).toBeLessThan(
    220,
  );
  expect(
    await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollbarColor,
    ),
  ).not.toBe("auto");
  await page.screenshot({
    path: "/tmp/chessmate-after-play.png",
    fullPage: true,
  });
  await page.getByRole("link", { name: "跳至主要內容" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.goto("/settings");
  await page.screenshot({
    path: "/tmp/chessmate-after-settings.png",
    fullPage: true,
  });
});

test("native selects, dialogs and route navigation remain keyboard-operable on narrow screens", async ({
  page,
}) => {
  let wallet = emptyWallet();
  for (let i = 5; i >= 0; i--)
    wallet = rewardTransition(
      wallet,
      { type: "visit" },
      Date.now() - i * 86400000,
    ).wallet;
  wallet = rewardTransition(wallet, { type: "buy", id: "w:jade" }).wallet;
  await page.goto("/");
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), {
    key: REWARDS_KEY,
    value: JSON.stringify(wallet),
  });
  await page.reload();
  const select = page.getByRole("combobox", {
    name: "自己的造型",
    exact: true,
  });
  await select.focus();
  await select.press("ArrowDown");
  await select.press("Enter");
  await expect(select).toHaveValue("w:jade");
  await select.click();
  await page.screenshot({ path: "/tmp/chessmate-select-open.png" });
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "開始新對局" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "關閉", exact: true }),
  ).toBeFocused();
  expect(await dialog.evaluate((el) => el.matches(":modal"))).toBe(true);
  await page.keyboard.press("Shift+Tab");
  await expect(
    dialog.getByRole("button", { name: "開始對弈", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    dialog.getByRole("button", { name: "關閉", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "開始新對局" })).toBeFocused();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [path, title] of routes) {
    await page.goto(path);
    await expect(
      page.getByRole("heading", { level: 1, name: title, exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  for (const link of await page
    .getByRole("navigation", { name: "主要導覽" })
    .getByRole("link")
    .all())
    await expect(link).toBeInViewport();
  wallet = rewardTransition(wallet, { type: "buy", id: "bg:night" }).wallet;
  wallet = rewardTransition(wallet, { type: "equip", id: "bg:night" }).wallet;
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), {
    key: REWARDS_KEY,
    value: JSON.stringify(wallet),
  });
  await page.goto("/settings");
  await expect(page.locator(".cosmetic-shell")).toHaveAttribute(
    "data-background",
    "night",
  );
  await expect(page.locator(".settings-next h3")).toHaveCSS(
    "color",
    "rgb(231, 237, 220)",
  );
  await page.goto("/shop");
  await page.screenshot({
    path: "/tmp/chessmate-after-shop-phone.png",
    fullPage: true,
  });
  await page.goto("/");
  await page.screenshot({
    path: "/tmp/chessmate-after-play-phone.png",
    fullPage: true,
  });
});

test("settings owns validation and protects an unsaved key without making a provider call", async ({
  page,
}) => {
  let posts = 0;
  await page.route("**/api/tutor/settings", (route) => {
    if (route.request().method() !== "GET") posts++;
    return route.fulfill({
      json: {
        available: false,
        source: "none",
        provider: null,
        model: null,
        expiresAt: null,
      },
    });
  });
  await page.goto("/settings");
  await page.locator("#tutor-api-key").fill("test-only-unsaved-key");
  await page.locator("#tutor-model").fill("https://invalid/model");
  await page
    .getByRole("button", { name: "測試連線並暫存", exact: true })
    .click();
  await expect(page.locator("#tutor-model")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(page.locator("#tutor-model")).toBeFocused();
  await expect(
    page.getByRole("alert").filter({ hasText: "模型 ID" }),
  ).toBeVisible();
  expect(posts).toBe(0);
  expect(
    await page.locator("form").evaluate((el: HTMLFormElement) => el.noValidate),
  ).toBe(true);
  await page.locator("#tutor-model").fill("gpt-4.1-mini");
  await page
    .getByRole("navigation", { name: "主要導覽" })
    .getByRole("link", { name: "每日任務", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "離開金鑰設定？" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "繼續設定", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator("#tutor-api-key")).toHaveValue(
    "test-only-unsaved-key",
  );
  await page.locator("#tutor-api-key").fill("");
  await page
    .getByRole("navigation", { name: "主要導覽" })
    .getByRole("link", { name: "每日任務", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "每日任務", level: 1 }),
  ).toBeVisible();
});
