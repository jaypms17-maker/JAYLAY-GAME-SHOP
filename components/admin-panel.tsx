'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useT } from '@/components/language-provider'
import { createClient } from '@/lib/supabase/client'
import {
  fileExt,
  formatLak,
  validImage,
  type Order,
  type OrderStatus,
  type Product,
  type Profile,
  type SellRequest,
} from '@/lib/shop'

type Tab = 'orders' | 'products' | 'customers' | 'sell'

type Props = {
  orders: Order[]
  products: Product[]
  profiles: Profile[]
  sellRequests: SellRequest[]
  signedUrls: Record<string, string>
}

function OrderRow({ order, customer, slipUrl }: { order: Order; customer?: Profile; slipUrl?: string }) {
  const { t } = useT()
  const router = useRouter()
  const [note, setNote] = useState(order.admin_note ?? '')
  const [error, setError] = useState('')

  async function setStatus(status: OrderStatus) {
    setError('')
    const { error: err } = await createClient()
      .from('orders')
      .update({ status, admin_note: note.trim() || null })
      .eq('id', order.id)
    if (err) return setError(t('common.error'))
    router.refresh()
  }

  return (
    <article className="panel order">
      <div className="row">
        <strong>{order.code}</strong>
        <span className={`badge ${order.status}`}>{t(`status.${order.status}`)}</span>
      </div>
      <div>
        {order.product_name} · <span className="price small">{formatLak(order.price)} LAK</span>
      </div>
      <div className="muted">
        {t('admin.customer')}: {customer?.full_name || '-'} · {customer?.email} · {customer?.phone}
      </div>
      <div className="muted">
        ID: {order.game_uid || '-'} · {order.contact}
      </div>
      {slipUrl ? (
        <a className="textlink" href={slipUrl} target="_blank" rel="noopener noreferrer">
          {t('admin.viewSlip')}
        </a>
      ) : (
        <span className="muted">{t('admin.noSlip')}</span>
      )}
      <input
        className="field"
        aria-label={t('admin.note')}
        placeholder={t('admin.note')}
        value={note}
        maxLength={300}
        onChange={(e) => setNote(e.target.value)}
      />
      <div className="actions">
        <button type="button" className="btn" onClick={() => setStatus('paid')}>
          {t('admin.verify')}
        </button>
        <button type="button" className="btn" onClick={() => setStatus('delivered')}>
          {t('admin.deliver')}
        </button>
        <button type="button" className="btn secondary" onClick={() => setStatus('rejected')}>
          {t('admin.reject')}
        </button>
        <button type="button" className="btn secondary" onClick={() => setStatus('cancelled')}>
          {t('admin.cancel')}
        </button>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </article>
  )
}

const EMPTY_PRODUCT = {
  id: '',
  category: 'topup' as Product['category'],
  game: '',
  name_lo: '',
  name_th: '',
  name_en: '',
  description_lo: '',
  description_th: '',
  description_en: '',
  price: '',
  image_url: '',
  active: true,
}

function ProductsTab({ products }: { products: Product[] }) {
  const { t, lang } = useT()
  const router = useRouter()
  const [form, setForm] = useState(EMPTY_PRODUCT)
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (k: keyof typeof EMPTY_PRODUCT, v: string | boolean) => setForm((f) => ({ ...f, [k]: v }))

  function edit(p: Product) {
    setForm({
      id: p.id,
      category: p.category,
      game: p.game,
      name_lo: p.name_lo,
      name_th: p.name_th,
      name_en: p.name_en,
      description_lo: p.description_lo ?? '',
      description_th: p.description_th ?? '',
      description_en: p.description_en ?? '',
      price: String(p.price),
      image_url: p.image_url ?? '',
      active: p.active,
    })
    setFile(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const price = Number(form.price)
    if (!Number.isInteger(price) || price <= 0) return setError(t('admin.price'))
    if (file && !validImage(file)) return setError(t('co.chooseFile'))
    setBusy(true)
    const supabase = createClient()
    let image_url = form.image_url.trim() || null
    if (file) {
      const path = `p-${Date.now()}.${fileExt(file)}`
      const up = await supabase.storage.from('product-images').upload(path, file, { contentType: file.type })
      if (up.error) {
        setBusy(false)
        return setError(t('common.error'))
      }
      image_url = supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl
    }
    const row = {
      category: form.category,
      game: form.game.trim(),
      name_lo: form.name_lo.trim(),
      name_th: form.name_th.trim(),
      name_en: form.name_en.trim(),
      description_lo: form.description_lo.trim() || null,
      description_th: form.description_th.trim() || null,
      description_en: form.description_en.trim() || null,
      price,
      image_url,
      active: form.active,
    }
    const { error: err } = form.id
      ? await supabase.from('products').update(row).eq('id', form.id)
      : await supabase.from('products').insert(row)
    setBusy(false)
    if (err) return setError(t('common.error'))
    setForm(EMPTY_PRODUCT)
    setFile(null)
    router.refresh()
  }

  async function toggle(p: Product) {
    await createClient().from('products').update({ active: !p.active }).eq('id', p.id)
    router.refresh()
  }

  async function remove(p: Product) {
    if (!window.confirm(t('admin.confirmDelete'))) return
    const { error: err } = await createClient().from('products').delete().eq('id', p.id)
    if (err) return setError(t('common.error'))
    router.refresh()
  }

  const text = (k: keyof typeof EMPTY_PRODUCT, label: Parameters<typeof t>[0], required = false) => (
    <>
      <label className="muted" htmlFor={`pf-${k}`}>
        {t(label)}
      </label>
      <input
        className="field"
        id={`pf-${k}`}
        required={required}
        value={String(form[k])}
        onChange={(e) => set(k, e.target.value)}
      />
    </>
  )

  return (
    <>
      <form className="panel" onSubmit={save}>
        <h2 className="h2">{form.id ? t('admin.edit') : t('admin.add')}</h2>
        <label className="muted" htmlFor="pf-category">
          {t('admin.category')}
        </label>
        <select
          className="field"
          id="pf-category"
          value={form.category}
          onChange={(e) => set('category', e.target.value)}
        >
          <option value="topup">{t('shop.topup')}</option>
          <option value="account">{t('shop.account')}</option>
        </select>
        {text('game', 'admin.game', true)}
        {text('name_lo', 'admin.nameLo', true)}
        {text('name_th', 'admin.nameTh', true)}
        {text('name_en', 'admin.nameEn', true)}
        {text('description_lo', 'admin.descLo')}
        {text('description_th', 'admin.descTh')}
        {text('description_en', 'admin.descEn')}
        <label className="muted" htmlFor="pf-price">
          {t('admin.price')}
        </label>
        <input
          className="field"
          id="pf-price"
          required
          inputMode="numeric"
          value={form.price}
          onChange={(e) => set('price', e.target.value.replace(/\D/g, ''))}
        />
        {text('image_url', 'admin.image')}
        <input
          className="field"
          type="file"
          aria-label={t('admin.image')}
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
        <label className="check">
          <input type="checkbox" checked={form.active} onChange={(e) => set('active', e.target.checked)} />
          {t('admin.active')}
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button type="submit" className="btn" disabled={busy}>
            {busy ? t('common.loading') : t('admin.save')}
          </button>
          {form.id && (
            <button type="button" className="btn secondary" onClick={() => setForm(EMPTY_PRODUCT)}>
              {t('admin.cancel')}
            </button>
          )}
        </div>
      </form>

      {products.map((p) => (
        <article key={p.id} className="panel order">
          <div className="row">
            <strong>{p[`name_${lang}`]}</strong>
            <span className={`badge ${p.active ? 'paid' : 'cancelled'}`}>{t('admin.active')}: {p.active ? 'ON' : 'OFF'}</span>
          </div>
          <div className="muted">
            {t(p.category === 'topup' ? 'shop.topup' : 'shop.account')} · {p.game} ·{' '}
            <span className="price small">{formatLak(p.price)} LAK</span>
          </div>
          <div className="actions">
            <button type="button" className="btn secondary" onClick={() => edit(p)}>
              {t('admin.edit')}
            </button>
            <button type="button" className="btn secondary" onClick={() => toggle(p)}>
              {t('admin.active')}
            </button>
            <button type="button" className="btn secondary" onClick={() => remove(p)}>
              {t('admin.delete')}
            </button>
          </div>
        </article>
      ))}
    </>
  )
}

function SellRow({ req, imageUrl }: { req: SellRequest; imageUrl?: string }) {
  const { t } = useT()
  const router = useRouter()
  const [note, setNote] = useState(req.admin_note ?? '')

  async function setStatus(status: SellRequest['status']) {
    await createClient()
      .from('sell_requests')
      .update({ status, admin_note: note.trim() || null })
      .eq('id', req.id)
    router.refresh()
  }

  return (
    <article className="panel order">
      <div className="row">
        <strong>{req.title}</strong>
        <span className={`badge ${req.status}`}>{t(`status.${req.status}`)}</span>
      </div>
      <div className="muted">
        {req.game} · {formatLak(req.asking_price)} LAK · {req.contact}
      </div>
      {req.description && <p className="note">{req.description}</p>}
      {imageUrl && (
        <a className="textlink" href={imageUrl} target="_blank" rel="noopener noreferrer">
          {t('sell.image')}
        </a>
      )}
      <input
        className="field"
        aria-label={t('admin.note')}
        placeholder={t('admin.note')}
        value={note}
        maxLength={300}
        onChange={(e) => setNote(e.target.value)}
      />
      <div className="actions">
        <button type="button" className="btn" onClick={() => setStatus('approved')}>
          {t('admin.approve')}
        </button>
        <button type="button" className="btn secondary" onClick={() => setStatus('rejected')}>
          {t('admin.reject')}
        </button>
      </div>
    </article>
  )
}

export function AdminPanel({ orders, products, profiles, sellRequests, signedUrls }: Props) {
  const { t } = useT()
  const [tab, setTab] = useState<Tab>('orders')
  const byId = new Map(profiles.map((p) => [p.id, p]))
  const tabs: Tab[] = ['orders', 'products', 'customers', 'sell']

  return (
    <main>
      <h1 className="h1">{t('admin.title')}</h1>
      <div className="tabs" role="tablist">
        {tabs.map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            className={tab === k ? 'tab active' : 'tab'}
            onClick={() => setTab(k)}
          >
            {t(`admin.${k}`)}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="grid">
          {orders.length === 0 && <p className="muted">{t('admin.empty')}</p>}
          {orders.map((o) => (
            <OrderRow
              key={o.id}
              order={o}
              customer={byId.get(o.user_id)}
              slipUrl={o.slip_path ? signedUrls[o.slip_path] : undefined}
            />
          ))}
        </div>
      )}

      {tab === 'products' && <ProductsTab products={products} />}

      {tab === 'customers' && (
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>{t('admin.name')}</th>
                <th>{t('auth.email')}</th>
                <th>{t('admin.phone')}</th>
                <th>{t('admin.orderCount')}</th>
                <th>{t('admin.joined')}</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((p) => (
                <tr key={p.id}>
                  <td>
                    {p.full_name || '-'} {p.role === 'admin' && <span className="badge paid">admin</span>}
                  </td>
                  <td>{p.email}</td>
                  <td>{p.phone || '-'}</td>
                  <td>{orders.filter((o) => o.user_id === p.id).length}</td>
                  <td>{new Date(p.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'sell' && (
        <div className="grid">
          {sellRequests.length === 0 && <p className="muted">{t('admin.empty')}</p>}
          {sellRequests.map((r) => (
            <SellRow key={r.id} req={r} imageUrl={r.image_path ? signedUrls[r.image_path] : undefined} />
          ))}
        </div>
      )}
    </main>
  )
}
