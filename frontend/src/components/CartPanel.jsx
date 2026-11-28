import { formatCurrency } from '../utils/formatCurrency'
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useNavigate } from 'react-router-dom'

export default function CartPanel() {
  const { items, updateQuantity, removeItem, clearCart, total, itemCount } = useCart()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <div style={{
        background: 'var(--color-paper)',
        border: '1px solid var(--color-rule)',
        borderRadius: 'var(--radius-card)',
        padding: 32,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
        textAlign: 'center',
      }}>
        <div style={{
          width: 56, height: 56,
          borderRadius: 16,
          background: 'var(--color-paper-2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <ShoppingBag size={24} color="var(--color-muted)" />
        </div>
        <div>
          <p style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 500, color: 'var(--color-ink)', margin: '0 0 4px' }}>
            Cart is empty
          </p>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--color-muted)', margin: 0 }}>
            Add products from the catalogue
          </p>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      background: 'var(--color-paper)',
      border: '1px solid var(--color-rule)',
      borderRadius: 'var(--radius-card)',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid var(--color-rule)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 500 }}>
          Cart · {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </span>
        <button
          onClick={clearCart}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-muted)', fontSize: '0.75rem', fontFamily: 'var(--font-body)' }}
        >
          Clear all
        </button>
      </div>

      {/* Items */}
      <div style={{ maxHeight: 340, overflowY: 'auto' }}>
        {items.map(({ product, quantity }) => (
          <div key={product.id} style={{
            padding: '14px 20px',
            borderBottom: '1px solid var(--color-rule)',
            display: 'flex', gap: 12, alignItems: 'center',
          }}>
            <img
              src={product.imageUrl}
              alt={product.name}
              style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover', flexShrink: 0, background: 'var(--color-paper-2)' }}
              onError={e => { e.target.style.display = 'none' }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.84rem', fontWeight: 500, color: 'var(--color-ink)', margin: '0 0 2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {product.name}
              </p>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', color: 'var(--color-muted)', margin: 0 }}>
                {formatCurrency(product.price)} × {quantity} = {formatCurrency(product.price * quantity)}
              </p>
            </div>
            {/* Qty controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button onClick={() => updateQuantity(product.id, -1)} style={qBtn}>
                <Minus size={12} />
              </button>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.84rem', fontWeight: 500, minWidth: 20, textAlign: 'center' }}>
                {quantity}
              </span>
              <button
                onClick={() => updateQuantity(product.id, 1)}
                disabled={quantity >= product.stockQuantity}
                style={{ ...qBtn, opacity: quantity >= product.stockQuantity ? 0.4 : 1 }}
              >
                <Plus size={12} />
              </button>
            </div>
            <button onClick={() => removeItem(product.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-muted)', padding: 4 }}>
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div style={{ padding: '16px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-muted)' }}>Total</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 500, color: 'var(--color-ink)' }}>
            {formatCurrency(total)}
          </span>
        </div>
        <button
          className="kiln-btn-primary"
          style={{ width: '100%', gap: 8 }}
          onClick={() => navigate('/checkout')}
        >
          Proceed to Checkout <ArrowRight size={15} />
        </button>
      </div>
    </div>
  )
}

const qBtn = {
  width: 26, height: 26,
  borderRadius: 8,
  border: '1px solid var(--color-rule)',
  background: 'var(--color-paper-2)',
  cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  color: 'var(--color-ink-2)',
}
