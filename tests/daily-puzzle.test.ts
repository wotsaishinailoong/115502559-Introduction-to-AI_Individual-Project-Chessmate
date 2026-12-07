import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Chess } from 'chess.js';
import { puzzleForDay, tryPuzzle } from '../lib/daily-puzzle.ts';
import { emptyWallet, rewardTransition } from '../lib/rewards.ts';

test('five consecutive Taipei dates offer five solvable lessons with a legal retry', () => {
  const positions = new Set();
  for (let date = 10; date < 15; date++) {
    const day = '2026-12-' + date;
    const puzzle = puzzleForDay(day);
    positions.add(puzzle.fen);
    const moves = new Chess(puzzle.fen).moves({verbose: true});
    const results = moves.map(m => tryPuzzle(day, m.from, m.to));
    assert.equal(results.filter(r => r?.solved).length, 1);
    assert.ok(results.some(r => !r?.solved));
    assert.equal(tryPuzzle(day, 'a1','a1'), null);
  }
  assert.equal(positions.size, 5);
});
test('puzzle reward is independent of reviews and a stale puzzle cannot claim the next day', () => {
  const now = Date.parse('2026-12-10T15:59:59Z');
  const claim = {type:'puzzle', day:'2026-12-10'} as const;
  const first = rewardTransition(emptyWallet(), claim, now).wallet;
  assert.equal(first.coins,30);
  assert.equal(rewardTransition(first, claim, now).wallet.coins,30);
  const next = rewardTransition(first, claim, now+1000).wallet;
  assert.equal(next.coins,50);
  assert.equal(rewardTransition(next, {...claim, day:'2026-12-11'}, now+1000).wallet.coins,60);
});
