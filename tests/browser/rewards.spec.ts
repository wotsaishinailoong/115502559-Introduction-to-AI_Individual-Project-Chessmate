import { test, expect } from '@playwright/test';
import { Chess } from 'chess.js';
import { emptyWallet, rewardTransition, REWARDS_KEY } from '../../lib/rewards';

test('daily login is credited once across reloads and simultaneous tabs',async({page,context})=>{
 const other=await context.newPage();await Promise.all([page.goto('/daily'),other.goto('/daily')]);
 await expect(page.getByLabel('金幣餘額')).toHaveText('◈ 20 金幣');await expect(other.getByLabel('金幣餘額')).toHaveText('◈ 20 金幣');
 await page.reload();await expect(page.getByLabel('金幣餘額')).toHaveText('◈ 20 金幣');
 await expect(page.locator('.task-progress').first()).toHaveText('今日已領取');await other.close();
});

test('dragging shows legal grey dots, clears them after an invalid drop and completes legal moves',async({page})=>{
 await page.goto('/');await expect(page.getByLabel('金幣餘額')).toHaveText('◈ 20 金幣');
 await page.locator('[data-square=e2]').scrollIntoViewIfNeeded();
 const start=await page.locator('[data-square=e2]').boundingBox();const end=await page.locator('[data-square=e4]').boundingBox();expect(start).toBeTruthy();expect(end).toBeTruthy();
 await page.mouse.move(start!.x+start!.width/2,start!.y+start!.height/2);await page.mouse.down();await page.mouse.move(start!.x+start!.width/2+12,start!.y+start!.height/2-12,{steps:5});
 await expect(page.locator('[data-square=e4] > div').last()).toHaveCSS('background-image',/radial-gradient/);await expect(page.locator('[data-square=e3] > div').last()).toHaveCSS('background-image',/radial-gradient/);await expect(page.locator('[data-square=e5] > div').last()).not.toHaveCSS('background-image',/radial-gradient/);
 const invalid=await page.locator('[data-square=e5]').boundingBox();await page.mouse.move(invalid!.x+invalid!.width/2,invalid!.y+invalid!.height/2,{steps:6});await page.mouse.up();
 await expect(page.locator('[data-square=e4] > div').last()).not.toHaveCSS('background-image',/radial-gradient/);await expect(page.locator('[data-square=e2] [data-piece=wP]')).toBeVisible();
 await page.mouse.move(start!.x+start!.width/2,start!.y+start!.height/2);await page.mouse.down();await page.mouse.move(end!.x+end!.width/2,end!.y+end!.height/2,{steps:10});await page.mouse.up();await expect(page.locator('.move-row button').first()).toHaveText('e4');
});

test('five actual player moves earn one daily reward and reload does not award old moves',async({page})=>{
 await page.goto('/');await expect(page.getByLabel('金幣餘額')).toHaveText('◈ 20 金幣');
 for(let i=0;i<5;i++){
  await expect(page.locator('.turn-indicator')).toHaveText('輪到你了',{timeout:30000});
  const pgn=await page.evaluate(()=>JSON.parse(localStorage.getItem('chessmate.game.v1')!).pgn as string);const game=new Chess();game.loadPgn(pgn);const move=game.moves({verbose:true}).find(m=>!m.promotion)!;
  await page.locator(`[data-square=${move.from}]`).click();await page.locator(`[data-square=${move.to}]`).click();
 }
 await expect(page.getByLabel('金幣餘額')).toHaveText('◈ 30 金幣');await page.reload();await expect(page.getByLabel('金幣餘額')).toHaveText('◈ 30 金幣');
 await page.goto('/daily');await expect(page.locator('.task-progress').nth(1)).toHaveText('今日已完成');
});

test('shop purchases, separate white equipment and backgrounds persist on both boards and mobile',async({page})=>{
 let wallet=emptyWallet();for(let i=5;i>=0;i--)wallet=rewardTransition(wallet,{type:'visit'},Date.now()-i*86400000).wallet;
 await page.goto('/shop');await page.evaluate(({key,value})=>localStorage.setItem(key,value),{key:REWARDS_KEY,value:JSON.stringify(wallet)});await page.reload();
 const jade=page.getByRole('article',{name:'翡翠白棋',exact:true});await jade.getByRole('button',{name:'購買 · 40 金幣',exact:true}).click();await expect(page.getByLabel('金幣餘額')).toHaveText('◈ 80 金幣');
 await jade.getByRole('button',{name:'裝備',exact:true}).click();await expect(jade.getByRole('button',{name:'使用中'})).toBeDisabled();await expect(page.getByRole('article',{name:'經典黑棋',exact:true}).getByRole('button')).toHaveText('使用中');
 const forest=page.getByRole('article',{name:'森林晨光',exact:true});await forest.getByRole('button',{name:'購買 · 60 金幣'}).click();await forest.getByRole('button',{name:'裝備',exact:true}).click();await expect(page.locator('.cosmetic-shell')).toHaveAttribute('data-background','forest');await expect(page.getByLabel('金幣餘額')).toHaveText('◈ 20 金幣');
 await expect(page.getByRole('article',{name:'曜石黑棋',exact:true}).getByRole('button')).toBeDisabled();
 await page.goto('/');await expect(page.locator('[data-square=e1] [data-skin="w:jade"]')).toBeVisible();await expect(page.locator('[data-square=e8] [data-skin]')).toHaveCount(0);
 await page.goto('/review');await expect(page.locator('[data-square=e1] [data-skin="w:jade"]')).toBeVisible();
 await page.setViewportSize({width:390,height:844});await page.goto('/shop');await expect(jade.getByRole('button')).toHaveText('使用中');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'/tmp/chessmate-shop-mobile.png',fullPage:true});
});

test('owned skins can be assigned to the AI and remain tied to white or black when sides switch',async({page})=>{
 let wallet=emptyWallet();for(let i=5;i>=0;i--)wallet=rewardTransition(wallet,{type:'visit'},Date.now()-i*86400000).wallet;
 wallet=rewardTransition(wallet,{type:'buy',id:'b:obsidian'}).wallet;wallet=rewardTransition(wallet,{type:'buy',id:'w:jade'}).wallet;
 await page.goto('/');await page.evaluate(({key,value})=>localStorage.setItem(key,value),{key:REWARDS_KEY,value:JSON.stringify(wallet)});await page.reload();
 const self=page.getByRole('combobox',{name:'自己的造型',exact:true}),ai=page.getByRole('combobox',{name:'AI 對手造型',exact:true});
 await expect(ai).toHaveValue('b:classic');await ai.selectOption('b:obsidian');await expect(page.locator('[data-square=e8] [data-skin="b:obsidian"]')).toBeVisible();await expect(page.locator('[data-square=e1] [data-skin]')).toHaveCount(0);
 await self.selectOption('w:jade');await page.reload();await expect(ai).toHaveValue('b:obsidian');await expect(self).toHaveValue('w:jade');
 await page.getByRole('button',{name:'開始新對局'}).click();await page.getByRole('button',{name:'執黑後行'}).click();await page.getByRole('button',{name:'開始對弈',exact:true}).click();
 await expect(ai).toHaveValue('w:jade');await expect(self).toHaveValue('b:obsidian');await ai.selectOption('w:classic');await expect(page.locator('[data-square=e8] [data-skin="b:obsidian"]')).toBeVisible();await expect(page.locator('[data-square=e1] [data-skin]')).toHaveCount(0);
});

test('new collections equip all six piece types for both sides and persist across pages', async ({page}) => {
  const wallet = rewardTransition(emptyWallet(), {type:'visit'}).wallet;
  wallet.coins = 360;
  await page.goto('/shop');
  await page.evaluate(({ key, wallet }) => localStorage.setItem(key, JSON.stringify(wallet)),
    { key: REWARDS_KEY, wallet });
  await page.reload();
  for (const [style, name, background] of [
    ['pixel', '像素騎士', '像素草原'],
    ['sakura', '櫻花物語', '春櫻花雨'],
    ['ice', '冰晶王冠', '冰川稜鏡'],
  ]) {
    for (const label of [name + '・白方', name + '・黑方', background]) {
      const item = page.getByRole('article', {name:label, exact:true});
      await item.getByRole('button', {name:/購買/}).click();
      await item.getByRole('button', {name:'裝備', exact:true}).click();
      await expect(item.getByRole('button')).toHaveText('使用中');
    }
    await page.goto('/');
    await expect(page.locator('.cosmetic-shell')).toHaveAttribute('data-background', style);
    for (const color of ['w','b']) {
      await expect(page.locator(`[data-skin="${color}:${style}"]`)).toHaveCount(16);
    }
    await page.goto('/shop');
  }
  await expect(page.getByLabel('金幣餘額')).toHaveText('◈ 0 金幣');
  await page.screenshot({path:'/tmp/chessmate-new-shop.png',fullPage:true});
});
