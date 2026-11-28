import { useCart } from '../context/CartContext'
import { formatCurrency } from '../utils/formatCurrency'
import { Plus, Minus, Trash2, ShoppingBag } from 'lucide-react'

export default function ProductCard({ product }) {
  const { addToCart, items } = useCart()
  const inCart  = items.find(i => i.product.id === product.id)
  const isOOS   = product.stockQuantity === 0
  const isLow   = product.stockQuantity > 0 && product.stockQuantity <= 5

  const stockLabel = isOOS ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'
  const stockColor = isOOS ? 'var(--color-error)' : isLow ? 'var(--color-warning)' : 'var(--color-success)'
  const stockBg    = isOOS ? 'oklch(72% 0.15 27 / 0.1)' : isLow ? 'oklch(78% 0.14 70 / 0.12)' : 'oklch(76% 0.13 150 / 0.1)'

  return (
    <div style={{
      background: 'var(--color-paper)',
      border: '1px solid var(--color-rule)',
      borderRadius: 'var(--radius-card)',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      transition: 'box-shadow var(--dur-short) var(--ease-out), transform var(--dur-short) var(--ease-out)',
    }}
    onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-card)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
    onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none';               e.currentTarget.style.transform = 'translateY(0)' }}
    >
      {/* Image */}
      <div style={{ position: 'relative', aspectRatio: '4/3', overflow: 'hidden', background: 'var(--color-paper-2)' }}>
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          onError={e => { e.target.style.display = 'none' }}
          style={{
            width: '100%', height: '100%',
            objectFit: 'cover',
            filter: isOOS ? 'grayscale(60%) brightness(0.9)' : 'none',
            transition: 'transform var(--dur-short) var(--ease-out)',
          }}
        />
        {/* Stock badge overlay */}
        <div style={{
          position: 'absolute', top: 10, right: 10,
          background: stockBg,
          border: `1px solid ${stockColor}30`,
          borderRadius: 'var(--radius-pill)',
          padding: '2px 8px',
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: stockColor, flexShrink: 0 }} />
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.68rem', fontWeight: 600, color: stockColor }}>
            {stockLabel}
          </span>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.72rem', color: 'var(--color-muted)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            {product.sku}
          </span>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 500, color: 'var(--color-ink)', margin: '4px 0 0', letterSpacing: '-0.01em' }}>
            {product.name}
          </h3>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 500, color: 'var(--color-ink)' }}>
            {formatCurrency(product.price)}
          </span>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', color: 'var(--color-muted)' }}>
            {isOOS ? 'Unavailable' : `${product.stockQuantity} left`}
          </span>
        </div>

        {/* Add to cart */}
        {inCart ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--color-muted)', flex: 1 }}>
              {inCart.quantity} in cart
            </span>
            <span style={{
              background: 'var(--color-accent)',
              color: 'var(--color-accent-ink)',
              borderRadius: 'var(--radius-pill)',
              padding: '4px 10px',
              fontFamily: 'var(--font-body)',
              fontSize: '0.78rem',
              fontWeight: 500,
            }}>
              Added ✓
            </span>
          </div>
        ) : (
          <button
            className="kiln-btn-primary"
            disabled={isOOS}
            onClick={() => addToCart(product)}
            style={{ width: '100%', marginTop: 4, minHeight: 38, fontSize: '0.85rem' }}
          >
            <ShoppingBag size={15} />
            {isOOS ? 'Out of Stock' : 'Add to Cart'}
          </button>
        )}
      </div>
    </div>
  )
}
