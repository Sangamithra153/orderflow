import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import { orderService } from '../services/orderService'
import { formatCurrency } from '../utils/formatCurrency'
import { ArrowLeft, ArrowRight, User, MapPin, FileText, CheckCircle, Package, Plus, Minus, Trash2 } from 'lucide-react'

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat',
  'Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab',
  'Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh',
  'Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu','Delhi','Jammu and Kashmir',
  'Ladakh','Lakshadweep','Puducherry',
]

const STEP_LABELS = ['Cart Review', 'Customer Info', 'Order Review', 'Confirmation']

function StepIndicator({ step }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 40 }}>
      {STEP_LABELS.map((label, i) => {
        const idx = i + 1
        const done = step > idx
        const active = step === idx
        return (
          <div key={label} style={{ display: 'flex', alignItems: 'center', flex: i < 3 ? 1 : 'none' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600,
                background: done ? 'var(--color-accent)' : active ? 'var(--color-accent)' : 'var(--color-paper-3)',
                color: done || active ? 'var(--color-accent-ink)' : 'var(--color-muted)',
                transition: 'all 0.2s',
              }}>
                {done ? <CheckCircle size={16} /> : idx}
              </div>
              <span style={{
                fontFamily: 'var(--font-body)', fontSize: '0.72rem', fontWeight: active ? 600 : 400,
                color: active ? 'var(--color-accent)' : done ? 'var(--color-ink-2)' : 'var(--color-muted)',
                whiteSpace: 'nowrap',
              }}>{label}</span>
            </div>
            {i < 3 && (
              <div style={{
                flex: 1, height: 2, margin: '0 8px', marginTop: -18,
                background: done ? 'var(--color-accent)' : 'var(--color-rule)',
                transition: 'background 0.3s',
              }} />
            )}
          </div>
        )
      })}
    </div>
  )
}

function FieldError({ msg }) {
  if (!msg) return null
  return <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.76rem', color: 'var(--color-error)', margin: '4px 0 0', paddingLeft: 4 }}>{msg}</p>
}

function FormField({ label, required, error, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-ink-2)', marginBottom: 6 }}>
        {label} {required && <span style={{ color: 'var(--color-error)' }}>*</span>}
      </label>
      {children}
      <FieldError msg={error} />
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

export default function Checkout() {
  const navigate = useNavigate()
  const { items, total, clearCart, updateQuantity, removeItem } = useCart()
  const { addToast } = useToast()
  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [placedOrder, setPlacedOrder] = useState(null)

  const [form, setForm] = useState({
    customerName: '', phoneNumber: '', email: '',
    addressLine1: '', addressLine2: '', city: '', state: '', pinCode: '',
    orderNotes: '',
  })
  const [errors, setErrors] = useState({})

  // ─── Redirect if cart is empty and not on confirmation ──────────────────
  if (items.length === 0 && step !== 4) {
    return (
      <div className="page-enter" style={{ padding: '60px 40px', textAlign: 'center' }}>
        <Package size={48} color="var(--color-muted)" style={{ marginBottom: 20 }} />
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 500, color: 'var(--color-ink)', margin: '0 0 12px' }}>
          Your cart is empty
        </h2>
        <p style={{ fontFamily: 'var(--font-body)', color: 'var(--color-muted)', margin: '0 0 28px' }}>
          Add some products from the catalogue before proceeding to checkout.
        </p>
        <button className="kiln-btn-primary" onClick={() => navigate('/create-order')}>
          Browse Products
        </button>
      </div>
    )
  }

  const set = (k, v) => {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => ({ ...e, [k]: '' }))
  }

  // ─── Validation ──────────────────────────────────────────────────────────
  const validate = () => {
    const e = {}
    if (!form.customerName.trim()) e.customerName = 'Full name is required'
    if (!form.phoneNumber.trim()) e.phoneNumber = 'Phone number is required'
    else if (!/^[6-9]\d{9}$/.test(form.phoneNumber.trim())) e.phoneNumber = 'Enter a valid 10-digit Indian mobile number'
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email address'
    if (!form.addressLine1.trim()) e.addressLine1 = 'Address Line 1 is required'
    if (!form.city.trim()) e.city = 'City is required'
    if (!form.state) e.state = 'Please select a state'
    if (!form.pinCode.trim()) e.pinCode = 'PIN code is required'
    else if (!/^[1-9][0-9]{5}$/.test(form.pinCode.trim())) e.pinCode = 'Enter a valid 6-digit PIN code'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const goToInfo = () => setStep(2)
  const goToReview = () => { if (validate()) setStep(3) }
  const goBackToInfo = () => setStep(2)
  const goBackToCart = () => setStep(1)

  const handlePlaceOrder = async () => {
    setSubmitting(true)
    try {
      const payload = {
        customerName: form.customerName.trim(),
        phoneNumber: form.phoneNumber.trim(),
        email: form.email.trim() || null,
        addressLine1: form.addressLine1.trim(),
        addressLine2: form.addressLine2.trim() || null,
        city: form.city.trim(),
        state: form.state,
        pinCode: form.pinCode.trim(),
        orderNotes: form.orderNotes.trim() || null,
        items: items.map(i => ({ productId: i.product.id, quantity: i.quantity })),
      }
      const order = await orderService.create(payload)
      setPlacedOrder(order)
      clearCart()
      setStep(4)
    } catch (e) {
      addToast(e.message || 'Failed to place order', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  const inputStyle = { borderRadius: 10 }

  // ─── STEP 1: Cart Review (with quantity updates and item removal) ─────────
  const renderStepCart = () => (
    <div>
      <h2 style={sectionHead}>Review Your Cart</h2>
      <div className="kiln-card" style={{ marginBottom: 24, overflow: 'hidden' }}>
        {items.map(({ product, quantity }) => (
          <div key={product.id} style={{ display: 'flex', gap: 16, padding: '16px 20px', borderBottom: '1px solid var(--color-rule)', alignItems: 'center' }}>
            <img src={product.imageUrl} alt={product.name} style={{ width: 56, height: 56, borderRadius: 10, objectFit: 'cover', flexShrink: 0, background: 'var(--color-paper-2)' }} onError={e => e.target.style.display = 'none'} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: '0.9rem', color: 'var(--color-ink)', margin: '0 0 3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{product.name}</p>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--color-muted)', margin: 0 }}>{product.sku} · {formatCurrency(product.price)} each</p>
            </div>
            {/* Quantity controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button onClick={() => updateQuantity(product.id, -1)} style={qBtn} title="Decrease quantity">
                <Minus size={12} />
              </button>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.86rem', fontWeight: 500, minWidth: 22, textAlign: 'center' }}>
                {quantity}
              </span>
              <button
                onClick={() => updateQuantity(product.id, 1)}
                disabled={quantity >= product.stockQuantity}
                style={{ ...qBtn, opacity: quantity >= product.stockQuantity ? 0.4 : 1 }}
                title="Increase quantity"
              >
                <Plus size={12} />
              </button>
            </div>
            {/* Subtotal */}
            <div style={{ textAlign: 'right', minWidth: 80 }}>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 500, color: 'var(--color-ink)', margin: 0 }}>{formatCurrency(product.price * quantity)}</p>
            </div>
            {/* Remove */}
            <button
              onClick={() => removeItem(product.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-muted)', padding: 6 }}
              title="Remove product"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 20px', background: 'var(--color-paper-2)' }}>
          <span style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: '0.9rem', color: 'var(--color-ink-2)' }}>Order Total</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 500, color: 'var(--color-ink)' }}>{formatCurrency(total)}</span>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between' }}>
        <button className="kiln-btn-ghost" onClick={() => navigate('/create-order')}>
          <ArrowLeft size={15} /> Back to Catalogue
        </button>
        <button className="kiln-btn-primary" onClick={goToInfo}>
          Proceed to Customer Information <ArrowRight size={15} />
        </button>
      </div>
    </div>
  )

  // ─── STEP 2: Customer Info ───────────────────────────────────────────────
  const renderStepInfo = () => (
    <div>
      <h2 style={sectionHead}>Customer & Delivery Details</h2>

      {/* Customer Details */}
      <div className="kiln-card" style={{ padding: 28, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <User size={18} color="var(--color-accent)" />
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 500, color: 'var(--color-ink)', margin: 0 }}>Customer Details</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <FormField label="Full Name" required error={errors.customerName}>
            <input className="kiln-input" style={inputStyle} placeholder="e.g. Priya Sharma" value={form.customerName} onChange={e => set('customerName', e.target.value)} />
          </FormField>
          <FormField label="Phone Number" required error={errors.phoneNumber}>
            <input className="kiln-input" style={inputStyle} placeholder="10-digit mobile number" maxLength={10} value={form.phoneNumber} onChange={e => set('phoneNumber', e.target.value.replace(/\D/g, ''))} />
          </FormField>
          <FormField label="Email Address" error={errors.email} style={{ gridColumn: '1 / -1' }}>
            <input className="kiln-input" style={inputStyle} placeholder="priya@example.com (optional)" value={form.email} onChange={e => set('email', e.target.value)} />
          </FormField>
        </div>
      </div>

      {/* Delivery Address */}
      <div className="kiln-card" style={{ padding: 28, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <MapPin size={18} color="var(--color-accent)" />
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 500, color: 'var(--color-ink)', margin: 0 }}>Delivery Address</h3>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <FormField label="Address Line 1" required error={errors.addressLine1}>
              <input className="kiln-input" style={inputStyle} placeholder="Building, Street name" value={form.addressLine1} onChange={e => set('addressLine1', e.target.value)} />
            </FormField>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <FormField label="Address Line 2" error={errors.addressLine2}>
              <input className="kiln-input" style={inputStyle} placeholder="Landmark, Area (optional)" value={form.addressLine2} onChange={e => set('addressLine2', e.target.value)} />
            </FormField>
          </div>
          <FormField label="City" required error={errors.city}>
            <input className="kiln-input" style={inputStyle} placeholder="e.g. Mumbai" value={form.city} onChange={e => set('city', e.target.value)} />
          </FormField>
          <FormField label="PIN Code" required error={errors.pinCode}>
            <input className="kiln-input" style={inputStyle} placeholder="6-digit PIN (e.g. 400001)" maxLength={6} value={form.pinCode} onChange={e => set('pinCode', e.target.value.replace(/\D/g, ''))} />
          </FormField>
          <div style={{ gridColumn: '1 / -1' }}>
            <FormField label="State" required error={errors.state}>
              <select
                className="kiln-input"
                style={{ ...inputStyle, cursor: 'pointer' }}
                value={form.state}
                onChange={e => set('state', e.target.value)}
              >
                <option value="">Select state…</option>
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </FormField>
          </div>
        </div>
      </div>

      {/* Order Notes */}
      <div className="kiln-card" style={{ padding: 28, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <FileText size={18} color="var(--color-accent)" />
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 500, color: 'var(--color-ink)', margin: 0 }}>Additional Information</h3>
        </div>
        <FormField label="Order Notes" error={errors.orderNotes}>
          <textarea
            className="kiln-input"
            style={{ ...inputStyle, minHeight: 80, padding: '10px 16px', resize: 'vertical' }}
            placeholder="Delivery instructions, gift packaging notes, etc. (optional)"
            value={form.orderNotes}
            onChange={e => set('orderNotes', e.target.value)}
          />
        </FormField>
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between' }}>
        <button className="kiln-btn-ghost" onClick={goBackToCart}>
          <ArrowLeft size={15} /> Back to Cart
        </button>
        <button className="kiln-btn-primary" onClick={goToReview}>
          Review Order <ArrowRight size={15} />
        </button>
      </div>
    </div>
  )

  // ─── STEP 3: Order Review ────────────────────────────────────────────────
  const renderStepReview = () => (
    <div>
      <h2 style={sectionHead}>Review & Confirm Order</h2>

      {/* Customer summary */}
      <div className="kiln-card" style={{ padding: 24, marginBottom: 16 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 500, color: 'var(--color-ink)', margin: '0 0 16px' }}>Customer Details</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px', fontFamily: 'var(--font-body)', fontSize: '0.875rem' }}>
          <InfoRow label="Name" value={form.customerName} />
          <InfoRow label="Phone" value={form.phoneNumber} />
          {form.email && <InfoRow label="Email" value={form.email} />}
        </div>
      </div>

      {/* Address summary */}
      <div className="kiln-card" style={{ padding: 24, marginBottom: 16 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 500, color: 'var(--color-ink)', margin: '0 0 16px' }}>Delivery Address</h3>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-ink-2)', margin: 0, lineHeight: 1.7 }}>
          {form.addressLine1}<br />
          {form.addressLine2 && <>{form.addressLine2}<br /></>}
          {form.city}, {form.state} – {form.pinCode}
        </p>
        {form.orderNotes && (
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--color-muted)', margin: '12px 0 0', fontStyle: 'italic' }}>
            Note: {form.orderNotes}
          </p>
        )}
      </div>

      {/* Items summary */}
      <div className="kiln-card" style={{ marginBottom: 24, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-rule)' }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 500, color: 'var(--color-ink)', margin: 0 }}>
            Order Items · {items.length} product{items.length !== 1 ? 's' : ''}
          </h3>
        </div>
        {items.map(({ product, quantity }) => (
          <div key={product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderBottom: '1px solid var(--color-rule)' }}>
            <div>
              <p style={{ fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: '0.875rem', color: 'var(--color-ink)', margin: 0 }}>{product.name}</p>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.76rem', color: 'var(--color-muted)', margin: '2px 0 0' }}>{formatCurrency(product.price)} × {quantity}</p>
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 500, color: 'var(--color-ink)' }}>{formatCurrency(product.price * quantity)}</span>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 20px', background: 'var(--color-paper-2)' }}>
          <span style={{ fontFamily: 'var(--font-body)', fontWeight: 600, fontSize: '0.875rem', color: 'var(--color-ink-2)' }}>Grand Total</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', fontWeight: 500, color: 'var(--color-ink)' }}>{formatCurrency(total)}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between' }}>
        <button className="kiln-btn-ghost" onClick={goBackToInfo} disabled={submitting}>
          <ArrowLeft size={15} /> Back to Details
        </button>
        <button className="kiln-btn-primary" onClick={handlePlaceOrder} disabled={submitting} style={{ minWidth: 200 }}>
          {submitting ? 'Placing Order…' : 'Confirm and Place Order'}
        </button>
      </div>
    </div>
  )

  // ─── STEP 4: Confirmation ────────────────────────────────────────────────
  const renderStepConfirmation = () => (
    <div style={{ textAlign: 'center', paddingTop: 20 }}>
      <div style={{
        width: 72, height: 72, borderRadius: '50%',
        background: 'oklch(50% 0.16 58 / 0.12)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 24px',
      }}>
        <CheckCircle size={36} color="var(--color-accent)" strokeWidth={1.8} />
      </div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 500, letterSpacing: '-0.03em', color: 'var(--color-ink)', margin: '0 0 10px' }}>
        Order Placed Successfully!
      </h2>
      <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-muted)', margin: '0 0 36px' }}>
        Your order has been recorded in the system and is ready for packing.
      </p>

      {placedOrder && (
        <div className="kiln-card" style={{ maxWidth: 540, margin: '0 auto 32px', textAlign: 'left', overflow: 'hidden' }}>
          {/* Reference badge */}
          <div style={{ padding: '20px 24px', background: 'var(--color-paper-2)', borderBottom: '1px solid var(--color-rule)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--color-muted)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Order Reference</span>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 600, color: 'var(--color-accent)' }}>{placedOrder.orderReference}</span>
          </div>

          {/* Customer */}
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--color-rule)' }}>
            <InfoRow label="Customer" value={placedOrder.customerName} />
            <InfoRow label="Contact" value={placedOrder.phoneNumber} />
            {placedOrder.email && <InfoRow label="Email" value={placedOrder.email} />}
            <InfoRow label="Deliver To" value={`${placedOrder.addressLine1}, ${placedOrder.city}, ${placedOrder.state} - ${placedOrder.pinCode}`} />
          </div>

          {/* Items */}
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--color-rule)' }}>
            {placedOrder.items?.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.86rem', color: 'var(--color-ink-2)' }}>{item.productNameSnapshot} × {item.quantity}</span>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.86rem', color: 'var(--color-ink)' }}>{formatCurrency(item.subtotal)}</span>
              </div>
            ))}
          </div>

          {/* Total + status */}
          <div style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Initial Status</span>
              <div style={{ marginTop: 4 }}>
                <span style={{ background: 'oklch(50% 0.16 58 / 0.12)', color: 'var(--color-accent)', borderRadius: 'var(--radius-pill)', padding: '3px 10px', fontFamily: 'var(--font-body)', fontSize: '0.76rem', fontWeight: 600 }}>
                  PLACED
                </span>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Final Total</span>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 500, color: 'var(--color-ink)', marginTop: 2 }}>
                {formatCurrency(placedOrder.totalAmount)}
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button className="kiln-btn-primary" onClick={() => navigate(`/orders/${placedOrder?.id}`)}>
          View Order Details
        </button>
        <button className="kiln-btn-ghost" onClick={() => navigate('/dashboard')}>
          Return to Dashboard
        </button>
      </div>
    </div>
  )

  return (
    <div className="page-enter" style={{ padding: '40px', maxWidth: 760, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <h1 style={{
          fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 3vw, 2.4rem)',
          fontWeight: 500, letterSpacing: '-0.03em', color: 'var(--color-ink)', margin: '0 0 6px',
        }}>
          {step === 4 ? 'Order Confirmed' : 'Checkout'}
        </h1>
        {step < 4 && (
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-muted)', margin: 0 }}>
            Step {step} of 3 · {STEP_LABELS[step - 1]}
          </p>
        )}
      </div>

      <StepIndicator step={step} />

      {step === 1 && renderStepCart()}
      {step === 2 && renderStepInfo()}
      {step === 3 && renderStepReview()}
      {step === 4 && renderStepConfirmation()}
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 6, fontFamily: 'var(--font-body)', fontSize: '0.875rem' }}>
      <span style={{ color: 'var(--color-muted)', minWidth: 80, flexShrink: 0 }}>{label}</span>
      <span style={{ color: 'var(--color-ink)', fontWeight: 500 }}>{value}</span>
    </div>
  )
}

const sectionHead = {
  fontFamily: 'var(--font-display)',
  fontSize: '1.3rem',
  fontWeight: 500,
  letterSpacing: '-0.02em',
  color: 'var(--color-ink)',
  margin: '0 0 20px',
}
