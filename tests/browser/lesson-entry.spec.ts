import { expect, test } from '@playwright/test';

test('daily puzzle allows retries and grants its reward only once', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-10T04:00:00Z'));
  await page.goto('/');
  await page.getByRole('link', {name:'挑戰今日一題'}).click();
  const square = (id: string) => page.locator('#puzzle [data-square="' + id + '"]');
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
