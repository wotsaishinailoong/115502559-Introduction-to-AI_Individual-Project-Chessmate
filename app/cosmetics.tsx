'use client';
import { useMemo } from 'react';
import { defaultPieces, type PieceRenderObject } from 'react-chessboard';
import { useRewards } from './rewards-provider';
const paths: Record<string, string> = {
  P: 'M35 70 L40 49 Q23 36 38 23 Q50 12 62 23 Q77 36 60 49 L65 70 Z',
  R: 'M30 69 L32 38 L25 38 L25 20 L37 20 L37 29 L44 29 L44 20 L56 20 L56 29 L63 29 L63 20 L75 20 L75 38 L68 38 L70 69 Z',
  N: 'M29 69 L35 53 L58 42 L43 38 L28 44 L24 33 L40 19 L41 11 L54 18 Q78 26 71 69 Z',
  B: 'M33 69 L40 53 Q20 38 50 14 Q80 38 60 53 L67 69 Z M48 29 L58 40',
  Q: 'M29 69 L23 30 L39 43 L50 20 L61 43 L77 30 L71 69 Z',
  K: 'M34 69 L35 46 Q24 32 44 32 L44 25 L34 25 L34 16 L44 16 L44 8 L56 8 L56 16 L66 16 L66 25 L56 25 L56 32 Q76 32 65 46 L66 69 Z',
};
export function SkinPiece({ type, skin }: { type: string; skin: string }) {
  const white = type[0] === 'w'; const gold = skin.endsWith(':gold');
  const fill = gold ? white ? '#f3d581' : '#6c491b' : white ? '#d2f5e3' : '#383b59';
  const stroke = gold ? white ? '#79531c' : '#ffe3a0' : white ? '#26755e' : '#a6b4ed';
  return <svg viewBox="0 0 100 100" width="100%" height="100%" data-skin={skin} aria-hidden="true" style={{ overflow: 'visible' }}><g fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round"><path d={paths[type[1]]}/><path d="M30 70 H70 L75 83 H25 Z"/><path d="M23 84 H77 V90 H23 Z"/><path d="M36 77 H64" fill="none" strokeWidth="2"/><path d="M50 57 L55 62 L50 67 L45 62 Z" fill={stroke} stroke="none"/></g>{type[1] === 'N' && <circle cx="43" cy="29" r="2.5" fill={stroke}/>}</svg>;
}
export function useCosmeticPieces() {
  const { wallet } = useRewards(); const white = wallet?.equipped.w ?? 'w:classic'; const black = wallet?.equipped.b ?? 'b:classic';
  return useMemo(() => {
    const pieces: PieceRenderObject = { ...defaultPieces };
    for (const type of Object.keys(pieces)) { const skin = type[0] === 'w' ? white : black; if (!skin.endsWith(':classic')) pieces[type] = () => <SkinPiece type={type} skin={skin}/>; }
    return pieces;
  }, [white, black]);
}
