import Link from 'next/link';
export default function ProgressNav() { return <header className="topbar"><Link className="brand" href="/"><span className="brand-icon">♞</span><strong>棋伴<span>Chessmate</span></strong></Link><nav><Link href="/">對弈練習</Link><Link href="/review">復盤教室</Link><Link href="/daily">每日任務</Link><Link href="/shop">造型商店</Link></nav></header>; }
