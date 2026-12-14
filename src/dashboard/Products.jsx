import { useState } from 'react'
import { Field, ProductMedia, Spinner } from '../components/ui.jsx'
import { inr, productCategories } from '../data/products.js'
import { can } from '../data/roles.js'
import { backend } from '../lib/backend.js'
import { useAuth, useProducts, useToast } from '../lib/store.jsx'
import { useScrollLock } from '../motion/SmoothScroll.jsx'

const blank = { id: '', name: '', category: 'Hair Care', size: '', price: 0, stock: 0, tagline: '', description: '', highlights: [], image: '', active: true, art: { shape: 'bottle', tone: 'emerald' } }
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

function Editor({ product, isNew, onClose }) {
  const toast = useToast()
  const [p, setP] = useState({ ...product, highlightsText: (product.highlights || []).join('\n') })
  const [busy, setBusy] = useState(false)
  useScrollLock(true)
  const set = (k, num) => (e) => setP((x) => ({ ...x, [k]: num ? Number(e.target.value) : e.target.value }))

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const { highlightsText, _unseeded, ...rest } = p
      await backend.saveProduct({ ...rest, id: rest.id || slug(rest.name), highlights: highlightsText.split('\n').map((s) => s.trim()).filter(Boolean) })
      toast(`${p.name} saved`)
      onClose()
    } catch (err) {
      toast(err.message, 'error')
      setBusy(false)
    }
  }

  return (
    <div className="drawer" role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form className="drawer__panel" onSubmit={save} data-lenis-prevent>
        <header className="drawer__head">
          <div><small>{isNew ? 'New product' : 'Edit product'}</small><h2>{p.name || 'Untitled'}</h2></div>
          <button type="button" className="drawer__close" onClick={onClose} aria-label="Close">×</button>
        </header>
        <div className="editor__preview"><ProductMedia product={p} /></div>
        <div className="form-grid">
          <Field label="Name"><input required value={p.name} onChange={set('name')} /></Field>
          <div className="form-grid__pair">
            <Field label="Category">
              <select value={p.category} onChange={set('category')}>{productCategories.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}</select>
            </Field>
            <Field label="Size"><input value={p.size} onChange={set('size')} placeholder="200 ml" /></Field>
          </div>
          <div className="form-grid__pair">
            <Field label="Price (₹)"><input type="number" min="0" required value={p.price} onChange={set('price', true)} /></Field>
            <Field label="Stock"><input type="number" min="0" required value={p.stock} onChange={set('stock', true)} /></Field>
          </div>
          <Field label="Tagline"><input value={p.tagline} onChange={set('tagline')} /></Field>
          <Field label="Description"><textarea rows="3" value={p.description} onChange={set('description')} /></Field>
          <Field label="Highlights" hint="One per line"><textarea rows="3" value={p.highlightsText} onChange={set('highlightsText')} /></Field>
          <Field label="Image URL" hint="Leave empty to use the illustrated render."><input type="url" value={p.image} onChange={set('image')} placeholder="https://…" /></Field>
          <label className="check"><input type="checkbox" checked={p.active} onChange={(e) => setP((x) => ({ ...x, active: e.target.checked }))} /> Visible in the shop</label>
        </div>
        <div className="btn-row drawer__foot">
          <button className="btn btn--emerald" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button>
          <button type="button" className="btn btn--outline" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  )
}

export default function Products() {
  const { user } = useAuth()
  const toast = useToast()
  const products = useProducts({ includeHidden: true })
  const [editing, setEditing] = useState(null)
  const owner = can.deleteProducts(user.role)

  if (!products) return <div className="page-loading"><Spinner /></div>

  const quick = async (p, patch) => {
    try {
      await backend.saveProduct({ id: p.id, ...patch })
    } catch (e) {
      toast(e.message, 'error')
    }
  }
  const remove = async (p) => {
    if (!confirm(`Remove ${p.name} from the catalogue?`)) return
    try {
      await backend.deleteProduct(p.id)
      toast(`${p.name} removed`)
    } catch (e) {
      toast(e.message, 'error')
    }
  }
  const seed = async () => {
    try {
      await backend.seedCatalogue()
      toast('Sample catalogue loaded')
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  return (
    <div className="dash-page">
      <div className="dash-hello">
        <h1>Products <small className="muted">{products.length}</small></h1>
        <div className="btn-row">
          {owner && <button className="btn btn--outline btn--sm" onClick={seed}>{products.length ? 'Reset to sample catalogue' : 'Load sample catalogue'}</button>}
          {owner && <button className="btn btn--emerald btn--sm" onClick={() => setEditing({ ...blank, order: products.length + 1, _new: true })}>Add product</button>}
        </div>
      </div>
      {!products.length && <p className="dash-empty muted">The catalogue is empty. Load the 10-product sample catalogue, then edit each product.</p>}
      <div className="dash-card dash-card--flush">
        <table className="orders-table products-table">
          <thead><tr><th /><th>Product</th><th>Price</th><th>Stock</th><th>Visible</th><th /></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className={p.active ? '' : 'is-muted'}>
                <td className="products-table__thumb"><ProductMedia product={p} /></td>
                <td><strong>{p.name}</strong><small>{p.category} · {p.size}</small></td>
                <td>
                  <input className="inline-num" type="number" min="0" defaultValue={p.price} aria-label={`Price of ${p.name}`} onBlur={(e) => Number(e.target.value) !== p.price && quick(p, { price: Number(e.target.value) })} />
                  <small>{inr(p.price)}</small>
                </td>
                <td>
                  <input className={`inline-num ${p.stock <= 5 ? 'is-low' : ''}`} type="number" min="0" defaultValue={p.stock} aria-label={`Stock of ${p.name}`} onBlur={(e) => Number(e.target.value) !== p.stock && quick(p, { stock: Number(e.target.value) })} />
                </td>
                <td><label className="switch"><input type="checkbox" checked={p.active} onChange={(e) => quick(p, { active: e.target.checked })} /><span /></label></td>
                <td className="row-actions">
                  <button className="link-btn" onClick={() => setEditing(p)}>Edit</button>
                  {owner && <button className="link-btn link-btn--danger" onClick={() => remove(p)}>Remove</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && <Editor product={editing} isNew={Boolean(editing._new)} onClose={() => setEditing(null)} />}
    </div>
  )
}
