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
const pixelPaths: Record<string, string> = {
  P: 'M32 72V56H40V48H32V24H40V16H60V24H68V48H60V56H68V72Z',
  R: 'M28 72V48H20V16H32V28H44V16H56V28H68V16H80V48H72V72Z',
  N: 'M28 72V60H36V52H48V44H36V48H20V32H28V24H36V12H48V20H64V28H72V40H80V72Z',
  B: 'M28 72V64H36V52H28V28H36V20H44V12H56V20H64V28H72V52H64V64H72V72Z M44 28V36H52V44H60',
  Q: 'M28 72V52H20V20H32V32H40V24H44V12H56V24H60V32H68V20H80V52H72V72Z',
  K: 'M28 72V56H20V36H44V28H32V16H44V8H56V16H68V28H56V36H80V56H72V72Z',
};

const palettes: Record<string, [string, string, string]> = {
  'w:jade': ['#d2f5e3', '#26755e', '#26755e'],
  'b:obsidian': ['#383b59', '#a6b4ed', '#a6b4ed'],
  'w:gold': ['#f3d581', '#79531c', '#79531c'],
  'b:gold': ['#6c491b', '#ffe3a0', '#ffe3a0'],
  'w:pixel': ['#fff4bf', '#483424', '#e58b22'],
  'b:pixel': ['#30244d', '#efe3ff', '#a692ff'],
  'w:sakura': ['#fff1f4', '#862f51', '#db4976'],
  'b:sakura': ['#541d3e', '#ffc4d8', '#ff89af'],
  'w:ice': ['#e4fcff', '#174872', '#64cdef'],
  'b:ice': ['#112e58', '#abecff', '#459dea'],
};

export function SkinPiece({ type, skin }: { type: string; skin: string }) {
  const [fill, stroke, accent] = palettes[skin];
  const piece = type[1];
  const variant = skin.split(':')[1];
  const pixel = variant === 'pixel';
  const ice = variant === 'ice';
  const flower = variant === 'sakura';
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" data-skin={skin} aria-hidden="true">
      <g fill={fill} stroke={stroke} strokeWidth={pixel ? 4 : 3} strokeLinejoin={pixel || ice ? 'miter' : 'round'}>
        <path d={(pixel ? pixelPaths : paths)[piece]} />
        {pixel ? (
          <>
            <path d="M20 72H80V80H88V88H12V80H20Z" />
            <path d="M28 80H72 M40 60H60" stroke={accent} strokeWidth="6" />
          </>
        ) : (
          <>
            <path d="M30 70 H70 L75 83 H25 Z" />
            <path d={flower ? 'M20 90Q20 80 34 82H66Q80 80 80 90Z' : 'M23 84 H77 V90 H23 Z'} />
            <path d="M36 77 H64" stroke={accent} />
            {flower ? (
              <g fill={accent} stroke="none">
                {[0, 72, 144, 216, 288].map(angle => (
                  <ellipse key={angle} cx="50" cy="52" rx="3.6" ry="6" transform={`rotate(${angle} 50 58)`} />
                ))}
                <circle cx="50" cy="58" r="3" fill="#ffdf84" />
              </g>
            ) : ice ? (
              <g strokeWidth="1.7">
                <path d="M32 68L50 45L68 68Z" fill={accent} />
                <path d="M50 45V68H32Z" fill="#fff" opacity=".75" />
                <path d="M27 83L38 72L50 83L62 72L73 83" fill={accent} />
              </g>
            ) : <path d="M50 57 L55 62 L50 67 L45 62 Z" fill={stroke} stroke="none" />}
          </>
        )}
      </g>
      {piece === 'N' && (pixel
        ? <rect x="39" y="28" width="7" height="7" fill={stroke} />
        : <circle cx="43" cy="29" r="2.5" fill={stroke} />)}
    </svg>
  );
}
export function useCosmeticPieces() {
  const { wallet } = useRewards(); const white = wallet?.equipped.w ?? 'w:classic'; const black = wallet?.equipped.b ?? 'b:classic';
  return useMemo(() => {
    const pieces: PieceRenderObject = { ...defaultPieces };
    for (const type of Object.keys(pieces)) { const skin = type[0] === 'w' ? white : black; if (!skin.endsWith(':classic')) pieces[type] = () => <SkinPiece type={type} skin={skin}/>; }
    return pieces;
  }, [white, black]);
}
