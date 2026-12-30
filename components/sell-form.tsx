'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useT } from '@/components/language-provider'
import { createClient } from '@/lib/supabase/client'
import { fileExt, formatLak, validImage, type SellRequest } from '@/lib/shop'

export function SellForm({ requests }: { requests: SellRequest[] }) {
  const { t } = useT()
  const router = useRouter()
  const [game, setGame] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [contact, setContact] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setInfo('')
    const amount = Number(price)
    if (!Number.isInteger(amount) || amount <= 0) return setError(t('sell.price'))
    if (file && !validImage(file)) return setError(t('co.chooseFile'))
    setBusy(true)
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setBusy(false)
      return setError(t('co.loginFirst'))
    }
    let image_path: string | null = null
    if (file) {
      image_path = `${user.id}/sell-${Date.now()}.${fileExt(file)}`
      const up = await supabase.storage.from('uploads').upload(image_path, file, { contentType: file.type })
      if (up.error) {
        setBusy(false)
        return setError(t('common.error'))
      }
    }
    const { error: err } = await supabase.from('sell_requests').insert({
      game: game.trim(),
      title: title.trim(),
      description: description.trim() || null,
      asking_price: amount,
      contact: contact.trim(),
      image_path,
    })
    setBusy(false)
    if (err) return setError(t('common.error'))
    setInfo(t('sell.success'))
    setGame('')
    setTitle('')
    setDescription('')
    setPrice('')
    setContact('')
    setFile(null)
    router.refresh()
  }

  return (
    <main className="narrow">
      <form className="panel" onSubmit={submit}>
        <h1 className="h1">{t('sell.title')}</h1>
        <p className="note">{t('sell.desc')}</p>
        <label className="muted" htmlFor="s-game">
          {t('sell.game')}
        </label>
        <input className="field" id="s-game" required maxLength={100} value={game} onChange={(e) => setGame(e.target.value)} />
        <label className="muted" htmlFor="s-title">
          {t('sell.itemTitle')}
        </label>
        <input className="field" id="s-title" required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
        <label className="muted" htmlFor="s-desc">
          {t('sell.description')}
        </label>
        <textarea
          className="field"
          id="s-desc"
          rows={3}
          maxLength={2000}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <label className="muted" htmlFor="s-price">
          {t('sell.price')}
        </label>
        <input
          className="field"
          id="s-price"
          required
          inputMode="numeric"
          value={price}
          onChange={(e) => setPrice(e.target.value.replace(/\D/g, ''))}
        />
        <label className="muted" htmlFor="s-contact">
          {t('sell.contact')}
        </label>
        <input className="field" id="s-contact" required maxLength={200} value={contact} onChange={(e) => setContact(e.target.value)} />
        <label className="muted" htmlFor="s-img">
          {t('sell.image')}
        </label>
        <input
          className="field"
          id="s-img"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {info && (
          <p className="note" role="status">
            {info}
          </p>
        )}
        <button type="submit" className="btn" disabled={busy}>
          {busy ? t('common.loading') : t('sell.submit')}
        </button>
      </form>

      <h2 className="h2">{t('sell.mine')}</h2>
      {requests.map((r) => (
        <article key={r.id} className="panel order">
          <div className="row">
            <strong>{r.title}</strong>
            <span className={`badge ${r.status}`}>{t(`status.${r.status}`)}</span>
          </div>
          <div className="muted">
            {r.game} · {formatLak(r.asking_price)} LAK
          </div>
          {r.admin_note && <p className="note">{r.admin_note}</p>}
        </article>
      ))}
    </main>
  )
}
