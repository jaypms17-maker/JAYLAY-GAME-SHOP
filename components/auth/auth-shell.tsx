import Image from 'next/image'
import { SiteHeader } from '@/components/site-header'

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <>
      <SiteHeader />
      <main className="auth-main">
        <div className="auth-card">
          <aside className="auth-art" aria-hidden="true">
            <Image src="/images/game-pass.png" alt="" fill sizes="(min-width: 860px) 420px, 0px" priority />
            <div className="auth-art-copy">
              <div className="eyebrow">JAYLAY MEMBER</div>
              <p>ເຕີມໄວ ຕິດຕາມອໍເດີ້ໄດ້ທຸກເວລາ</p>
            </div>
          </aside>
          <section className="auth-panel" aria-labelledby="auth-title">
            <div className="eyebrow">{eyebrow}</div>
            <h1 id="auth-title" className="auth-title">
              {title}
            </h1>
            {description && <p className="muted auth-desc">{description}</p>}
            {children}
          </section>
        </div>
      </main>
      <footer>© JAYLAY GAME SHOP</footer>
    </>
  )
}
