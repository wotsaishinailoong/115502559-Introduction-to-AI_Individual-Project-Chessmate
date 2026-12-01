import { test } from 'node:test';
import assert from 'node:assert/strict';
import { commitReward, emptyWallet, parseWallet, readWallet, REWARDS_KEY, rewardTransition, taipeiDay } from '../lib/rewards.ts';
const now=Date.parse('2026-12-01T08:00:00Z');
const visit=()=>rewardTransition(emptyWallet(),{type:'visit'},now).wallet;
test('Taipei midnight resets daily claims without losing balance, purchases or equipment',()=>{
 assert.equal(taipeiDay(Date.parse('2026-12-01T15:59:59Z')),'2026-12-01');assert.equal(taipeiDay(Date.parse('2026-12-01T16:00:00Z')),'2026-12-02');
 let w=visit();assert.equal(w.coins,20);assert.equal(rewardTransition(w,{type:'visit'},now).wallet.coins,20);
 for(let i=0;i<5;i++)w=rewardTransition(w,{type:'practice',kind:'review',id:`position-${i}`},now).wallet;
 w=rewardTransition(w,{type:'buy',id:'w:jade'},now).wallet;w=rewardTransition(w,{type:'equip',id:'w:jade'},now).wallet;
 const next=rewardTransition(w,{type:'visit'},Date.parse('2026-12-01T16:00:00Z')).wallet;
 assert.equal(next.coins,w.coins+20);assert.deepEqual(next.daily.reviews,[]);assert.equal(next.equipped.w,'w:jade');assert.ok(next.owned.includes('w:jade'));
 assert.throws(()=>rewardTransition(next,{type:'visit'},now),/日期/);
});
test('practice rewards deduplicate positions and cap five reviews and five unique player moves per day',()=>{
 let w=visit();
 for(let i=0;i<10;i++)w=rewardTransition(w,{type:'practice',kind:'review',id:`position-${i%6}`},now).wallet;
 assert.equal(w.coins,70);assert.equal(w.daily.reviews.length,5);
 for(let i=0;i<20;i++)w=rewardTransition(w,{type:'play-move',id:`position-${i%5}`},now).wallet;
 assert.equal(w.coins,80);assert.equal(w.daily.moves.length,5);assert.equal(w.daily.play,true);
 let partial=visit();for(let i=0;i<8;i++)partial=rewardTransition(partial,{type:'play-move',id:'same-after-undo'},now).wallet;
 assert.equal(partial.coins,20);assert.equal(partial.daily.moves.length,1);
});
test('purchases cannot overspend, charge twice, or equip unowned and opposite-side items',()=>{
 let w=visit();assert.throws(()=>rewardTransition(w,{type:'buy',id:'w:jade'},now),/金幣不足/);assert.equal(w.coins,20);
 assert.throws(()=>rewardTransition(w,{type:'equip',id:'w:jade'},now),/先購買/);
 for(let i=0;i<4;i++)w=rewardTransition(w,{type:'practice',kind:'review',id:`q${i}`},now).wallet;
 w=rewardTransition(w,{type:'buy',id:'w:jade'},now).wallet;assert.equal(w.coins,20);
 assert.throws(()=>rewardTransition(w,{type:'buy',id:'w:jade'},now),/重複購買/);
 w=rewardTransition(w,{type:'equip',id:'w:jade'},now).wallet;assert.equal(w.equipped.b,'b:classic');assert.equal(w.equipped.w,'w:jade');
 assert.throws(()=>parseWallet(JSON.stringify({...w,equipped:{...w.equipped,b:'w:jade'}})));
 assert.throws(()=>rewardTransition(w,{type:'buy',id:'invented'},now));
});
test('corrupt or unavailable storage is never replaced and failed writes do not report successful spending',()=>{
 let raw:string|null='broken';const storage={getItem:()=>raw,setItem:(_key:string,value:string)=>{raw=value;}};
 assert.throws(()=>commitReward(storage,{type:'visit'},now));assert.equal(raw,'broken');
 raw=null;commitReward(storage,{type:'visit'},now);const before=raw;
 assert.throws(()=>commitReward({getItem:()=>raw,setItem:()=>{throw new Error('quota');}},{type:'practice',kind:'review',id:'a'},now),/quota/);assert.equal(raw,before);assert.equal(readWallet(storage).coins,20);
 assert.equal(REWARDS_KEY,'chessmate.rewards.v1');assert.throws(()=>parseWallet(JSON.stringify({...visit(),coins:-1})));
});
