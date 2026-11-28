import { useEffect, useState, useCallback } from 'react'
import { productService } from '../services/productService'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import ProductCard from '../components/ProductCard'
import CartPanel from '../components/CartPanel'
import LoadingState from '../components/LoadingState'
import EmptyState from '../components/EmptyState'
import { Search, RefreshCw } from 'lucide-react'

export default function CreateOrder() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const { addToast } = useToast()

  const fetchProducts = useCallback(() => {
    setLoading(true)
    productService.getAll(search)
      .then(setProducts)
      .catch(e => addToast(e.message, 'error'))
      .finally(() => setLoading(false))
  }, [search])

  useEffect(() => {
    const delay = setTimeout(fetchProducts, 300)
    return () => clearTimeout(delay)
  }, [search])

  return (
    <div className="page-enter" style={{ padding: '40px', maxWidth: 1300 }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(1.8rem, 3vw, 2.6rem)',
          fontWeight: 500,
          letterSpacing: '-0.03em',
          color: 'var(--color-ink)',
          margin: '0 0 6px',
        }}>
          Create Order
        </h1>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--color-muted)', margin: 0 }}>
          Add products to the cart, then proceed to checkout to enter customer details.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32, alignItems: 'start' }}>
        {/* Left: Catalogue */}
        <div>
          {/* Search */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 24, alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted)', pointerEvents: 'none' }} />
              <input
                className="kiln-input"
                style={{ paddingLeft: 42 }}
                placeholder="Search products by name or SKU…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button className="kiln-btn-ghost" onClick={fetchProducts} style={{ minHeight: 44, padding: '0 14px' }}>
              <RefreshCw size={15} />
            </button>
          </div>

          {loading ? (
            <LoadingState message="Loading products…" />
          ) : products.length === 0 ? (
            <EmptyState title="No products found" message="Try a different search term." />
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: 20,
            }}>
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>

        {/* Right: Cart */}
        <div style={{ position: 'sticky', top: 24 }}>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.1rem',
            fontWeight: 500,
            color: 'var(--color-ink)',
            marginBottom: 16,
            letterSpacing: '-0.02em',
          }}>
            Order Summary
          </h2>
          <CartPanel />
        </div>
      </div>
    </div>
  )
}
