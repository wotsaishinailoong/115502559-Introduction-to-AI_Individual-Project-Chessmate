import { Chess } from 'chess.js';

const puzzles = [
  { fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', goal: 'mate', hint: '黑王被自己的兵堵住了。試著讓車控制第八橫列。', lesson: '白車走到 a8，封住底線。黑王前面的三個兵也堵住了逃生格。' },
  { fen: '6k1/8/8/3q4/8/2N5/8/6K1 w - - 0 1', goal: 'queen', hint: '先找出能走日字的棋子，再看它能不能跳到黑后所在的格子。', lesson: '白馬從 c3 跳到 d5。馬能跳過其他棋子，黑后也沒有棋子保護。' },
  { fen: 'r5k1/8/8/8/8/8/5PPP/6K1 b - - 0 1', goal: 'mate', hint: '白王前面的兵堵住了退路。想想黑車如何控制第一橫列。', lesson: '黑車走到 a1 控制整條底線，白王被自己的兵擋住，無處可逃。' },
  { fen: '6k1/8/5q2/8/8/2B5/8/6K1 w - - 0 1', goal: 'queen', hint: '從黑后往左下方沿著斜線找白棋。', lesson: '從 c3 沿斜線往右上看，白象可以直接吃掉 f6 的黑后。' },
  { fen: '6k1/8/4n3/8/3Q4/8/8/6K1 b - - 0 1', goal: 'queen', hint: '從白后的位置倒推，哪一匹馬能跳到這裡？', lesson: '黑馬從 e6 跳到 d4，吃掉沒有保護的白后。' },
  {
    fen: '7k/8/3N4/4q3/8/8/8/6K1 w - - 0 1',
    goal: 'fork',
    hint: '先找出白馬能將軍的格子，再看看從那裡能不能攻擊黑后。',
    lesson: '白馬跳到 f7，同時攻擊 h8 的黑王和 e5 的黑后。黑方必須先解將，白馬下一步就能吃后。',
  },
] as const;

export const instructions = {
  mate: '找出一步將死',
  queen: '吃掉對方的皇后',
  fork: '用馬同時攻擊黑王和黑后',
};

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
  let solved = move.captured === 'q';
  if (puzzle.goal === 'mate') solved = game.isCheckmate();
  if (puzzle.goal === 'fork') {
    solved = move.piece === 'n' && game.isCheck() && game.attackers('e5', 'w').includes(move.to);
  }
  return { solved, fen: game.fen(), san: move.san };
}
