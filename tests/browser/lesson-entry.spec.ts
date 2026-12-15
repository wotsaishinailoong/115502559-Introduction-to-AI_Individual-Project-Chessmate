import { expect, test } from '@playwright/test';

test('daily puzzle allows retries and grants its reward only once', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-11T04:00:00Z'));
  await page.goto('/');
  await page.getByRole('link', {name:'挑戰今日一題'}).click();
  const square = (id: string) => page.locator('#puzzle [data-square="' + id + '"]');
  await page.getByRole('button', {name:'看提示'}).click();
  await expect(page.locator('#puzzle')).toContainText('第一橫列');
  await expect(page.getByLabel('金幣餘額')).toHaveText('◈ 20 金幣');
  await square('a8').click();
  await square('a7').click();
  await expect(page.locator('#puzzle')).toContainText('再試一次');
  await square('a8').click();
  await square('a1').click();
  await expect(page.locator('#puzzle')).toContainText('答對了');
  await expect(page.getByLabel('金幣餘額')).toHaveText('◈ 30 金幣');
  await page.reload();
  await expect(page.locator('#puzzle')).toContainText('今日獎勵已領取');
  await square('a8').click();
  await square('a1').click();
  await expect(page.locator('#puzzle')).toContainText('答對了');
  await expect(page.getByLabel('金幣餘額')).toHaveText('◈ 30 金幣');
});

test('resignation opens a review of the game just played', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-square=e2]').click();
  await page.locator('[data-square=e4]').click();
  await page.getByRole('button', {name:'認輸並結束對局'}).click();
  await page.getByRole('button', {name:'確認認輸'}).click();
  await page.getByRole('link', {name:'看看我哪一步可以更好'}).click();
  await expect(page.getByLabel('PGN 棋譜')).toHaveValue(/1\. e4/);
  await expect(page.getByRole('button', {name:'開始分析棋局'})).toBeEnabled();
});

test('checkmate highlights and preview follow the displayed position', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('chessmate.game.v1', JSON.stringify({
      pgn: '1. f3 e5 2. g4 Qh4# 0-1', player: 'b', level: 'beginner',
    }));
  });
  await page.goto('/');
  await expect(page.locator('.coach-card')).toContainText('h4 的棋子將死了 e1');
  await page.getByRole('button', { name: '回到開局', exact: true }).click();
  await expect(page.locator('.coach-card')).not.toContainText('將死');
  await page.getByRole('link', {name:'看看我哪一步可以更好'}).click();
  await expect(page.locator('.review-board-heading')).toContainText('第 4 手之後');
  await page.getByLabel('PGN 棋譜').fill('1. e4');
  await expect(page.locator('.review-board-heading')).toContainText('第 1 手之後');
  await expect(page.locator('[data-square=e4] [data-piece=wP]')).toBeVisible();
  await page.getByRole('button', {name:'載入示範棋局'}).click();
  await page.getByRole('button', {name:'載入我的對局'}).click();
  await expect(page.getByRole('button', {name:'黑方', exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('[data-square=h4] [data-piece=bQ]')).toBeVisible();
});
