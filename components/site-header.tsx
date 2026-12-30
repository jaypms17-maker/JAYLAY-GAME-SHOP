import Link from 'next/link'

export function SiteHeader() {
  return (
    <header>
      <div>
        <Link href="/" className="brand">
          JAYLAY <span>GAME SHOP</span>
        </Link>
        <div className="tag">TOP-UP · GAME ACCOUNTS</div>
      </div>
      <div className="tag">LAK · BCEL QR</div>
    </header>
  )
}
