import { Chess } from 'chess.js';

const puzzles = [
  { fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', goal: 'mate', lesson: '白車走到 a8，封住底線。黑王前面的三個兵也堵住了逃生格。' },
  { fen: '6k1/8/8/3q4/8/2N5/8/6K1 w - - 0 1', goal: 'queen', lesson: '白馬從 c3 跳到 d5。馬能跳過其他棋子，黑后也沒有棋子保護。' },
  { fen: 'r5k1/8/8/8/8/8/5PPP/6K1 b - - 0 1', goal: 'mate', lesson: '黑車走到 a1 控制整條底線，白王被自己的兵擋住，無處可逃。' },
  { fen: '6k1/8/5q2/8/8/2B5/8/6K1 w - - 0 1', goal: 'queen', lesson: '從 c3 沿斜線往右上看，白象可以直接吃掉 f6 的黑后。' },
  { fen: '6k1/8/4n3/8/3Q4/8/8/6K1 b - - 0 1', goal: 'queen', lesson: '黑馬從 e6 跳到 d4，吃掉沒有保護的白后。' },
] as const;

export function puzzleForDay(day: string) {
  const index = Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000);
  return puzzles[((index % puzzles.length) + puzzles.length) % puzzles.length];
}

export function tryPuzzle(day: string, from: string, to: string) {
  const puzzle = puzzleForDay(day);
  const game = new Chess(puzzle.fen);
  const move = game.moves({ verbose: true }).find(m => m.from === from && m.to === to);
  if (!move) return null;
  game.move(move);
  return { solved: puzzle.goal === 'mate' ? game.isCheckmate() : move.captured === 'q', fen: game.fen(), san: move.san };
}
