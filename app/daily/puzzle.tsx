"use client";
import { useState } from "react";
import { Chess, type Square } from "chess.js";
import { Chessboard } from "react-chessboard";
import { instructions, puzzleForDay, tryPuzzle } from "../../lib/daily-puzzle";
import { useCosmeticPieces } from "../cosmetics";
import { useRewards } from "../rewards-provider";

export default function DailyPuzzle({ day }: { day: string }) {
  const puzzle = puzzleForDay(day);
  const { wallet, act } = useRewards();
  const pieces = useCosmeticPieces();
  const [selected, select] = useState<Square | null>(null);
  const [answer, setAnswer] = useState<ReturnType<typeof tryPuzzle>>(null);
  const [hint, setHint] = useState(false);
  const solved = !!answer?.solved;
  const game = new Chess(puzzle.fen);
  const color = game.turn();
  const side = color === "w" ? "白方" : "黑方";
  const styles = Object.fromEntries((selected ? game.moves({square: selected, verbose: true}) : [])
    .map(move => [move.to, {backgroundImage: "radial-gradient(circle, #47534e88 18%, transparent 20%)"}]));

  function attempt(from: string, to: string) {
    select(null);
    if (solved) return false;
    const result = tryPuzzle(day, from, to);
    if (!result) return false;
    setAnswer(result);
    if (result.solved) void act({type: "puzzle", day});
    return result.solved;
  }

  return <section className="session-card daily-puzzle">
    <div>
      <h2>今日一題</h2>
      <p><strong>{side}先走，{instructions[puzzle.goal]}。</strong></p>
      <p>點選或拖曳棋子作答。每天首次答對可得 10 金幣。</p>
      {wallet?.daily.puzzle && <p className="task-progress">今日獎勵已領取</p>}
      {!solved && (
        <button className="text-button" aria-expanded={hint} onClick={() => setHint(!hint)}>
          {hint ? "收起提示" : "看提示"}
        </button>
      )}
      {hint && !solved && <p>{puzzle.hint}</p>}
      <p aria-live="polite">{answer && (solved ? `答對了！${answer.san}。 ${puzzle.lesson}` : `${answer.san} 是合法走法，但還沒達成目標。再試一次！`)}</p>
      {solved && <button className="text-button" onClick={() => { setAnswer(null); setHint(false); }}>重新練習</button>}
    </div>
    <div className="board-frame">
      <Chessboard options={{id: "daily-puzzle", pieces, position: answer?.solved ? answer.fen : puzzle.fen,
        boardOrientation: color === "w" ? "white" : "black", squareStyles: styles,
        darkSquareStyle: {backgroundColor: "#79958b"}, lightSquareStyle: {backgroundColor: "#f0eee5"},
        allowDragging: !solved, canDragPiece: ({piece}) => !solved && piece.pieceType[0] === color,
        onPieceDrag: ({square}) => select(square as Square), onPieceDragCancel: () => select(null),
        onPieceDrop: ({sourceSquare,targetSquare}) => {
          if (targetSquare) return attempt(sourceSquare,targetSquare);
          select(null);
          return false;
        },
        onSquareClick: ({square}) => {
          if (solved) return;
          const target = square as Square;
          if (game.get(target)?.color === color) select(target === selected ? null : target);
          else if (selected) attempt(selected,target);
        }
      }}/>
    </div>
  </section>;
}
