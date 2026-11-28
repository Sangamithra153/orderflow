import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { orderService } from '../services/orderService'
import { useToast } from '../context/ToastContext'
import StatusBadge from '../components/StatusBadge'
import OrderTimeline from '../components/OrderTimeline'
import ConfirmDialog from '../components/ConfirmDialog'
import LoadingState from '../components/LoadingState'
import { formatCurrency } from '../utils/formatCurrency'
import { formatDate } from '../utils/formatDate'
import { ArrowLeft, Package, Truck, XCircle, User, MapPin, MessageSquare } from 'lucide-react'

export default function OrderDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToast } = useToast()
  const [order, setOrder]           = useState(null)
  const [loading, setLoading]       = useState(true)
  const [working, setWorking]       = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)

  const load = () => {
    setLoading(true)
    orderService.getById(id)
      .then(setOrder)
      .catch(e => { addToast(e.message, 'error'); navigate('/orders') })
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [id])

  const transition = async (newStatus) => {
    setWorking(true)
    try {
      const updated = await orderService.updateStatus(id, newStatus)
      setOrder(updated)
      addToast(`Order moved to ${newStatus}`, 'success')
    } catch (e) {
      addToast(e.message, 'error')
    } finally { setWorking(false) }
  }

  const handleCancel = async () => {
    setConfirmCancel(false)
    setWorking(true)
    try {
      const updated = await orderService.cancel(id)
      setOrder(updated)
      addToast('Order cancelled. Stock has been restored.', 'success')
    } catch (e) {
      addToast(e.message, 'error')
    } finally { setWorking(false) }
  }

  if (loading) return <LoadingState message="Loading order details…" />

  const { status } = order
  const canPack   = status === 'PLACED'
  const canShip   = status === 'PACKED'
  const canCancel = status === 'PLACED' || status === 'PACKED'

  const place = order.city && order.state
    ? `${order.city}, ${order.state}`
    : order.city
    ? order.city
    : 'Store Counter / In-Store'

  return (
    <div className="page-enter" style={{ padding: '40px', maxWidth: 960 }}>
      {/* Back */}
      <button
        onClick={() => navigate('/orders')}
        style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-muted)', fontFamily: 'var(--font-body)', fontSize: '0.84rem', padding: 0, marginBottom: 28 }}
      >
        <ArrowLeft size={15} /> Back to Orders
      </button>

      {/* Title row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 3vw, 2.2rem)', fontWeight: 500, letterSpacing: '-0.03em', color: 'var(--color-ink)', margin: '0 0 8px' }}>
            {order.orderReference}
          </h1>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <StatusBadge status={status} />
            <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--color-muted)' }}>
              {formatDate(order.createdAt)}
            </span>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontFamily: 'var(--font-body)',
              fontSize: '0.78rem',
              fontWeight: 500,
              color: 'var(--color-ink)',
              background: 'var(--color-paper-2)',
              padding: '3px 10px',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--color-rule)',
            }}>
              <MapPin size={12} color="var(--color-accent)" />
              {place}
            </span>
          </div>
        </div>
        {/* Actions */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {canPack && (
            <button className="kiln-btn-ghost" disabled={working} onClick={() => transition('PACKED')} style={{ gap: 6, display: 'flex', alignItems: 'center' }}>
              <Package size={15} /> Mark Packed
            </button>
          )}
          {canShip && (
            <button className="kiln-btn-primary" disabled={working} onClick={() => transition('SHIPPED')} style={{ gap: 6, display: 'flex', alignItems: 'center' }}>
              <Truck size={15} /> Mark Shipped
            </button>
          )}
          {canCancel && (
            <button
              disabled={working}
              onClick={() => setConfirmCancel(true)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                minHeight: 44, padding: '0 18px', borderRadius: 'var(--radius-pill)',
                border: '1px solid oklch(72% 0.15 27 / 0.3)',
                background: 'oklch(72% 0.15 27 / 0.08)',
                color: 'var(--color-error)',
                fontFamily: 'var(--font-body)', fontSize: '0.875rem', fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              <XCircle size={15} /> Cancel Order
            </button>
          )}
        </div>
      </div>

      {/* Timeline */}
      <div style={{ background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius: 'var(--radius-card)', padding: '24px', marginBottom: 20 }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 500, color: 'var(--color-ink)', marginBottom: 20 }}>
          Fulfilment Timeline
        </h2>
        <OrderTimeline status={status} />
      </div>

      {/* Customer Info */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Customer details */}
        <div style={{ background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius: 'var(--radius-card)', padding: '20px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <User size={16} color="var(--color-accent)" />
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 500, color: 'var(--color-ink)', margin: 0 }}>
              Customer Details
            </h2>
          </div>
          <InfoRow label="Name" value={order.customerName || 'Store Walk-in Customer'} />
          <InfoRow label="Phone" value={order.phoneNumber || '—'} />
          {order.email && <InfoRow label="Email" value={order.email} />}
        </div>

        {/* Delivery address */}
        <div style={{ background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius: 'var(--radius-card)', padding: '20px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <MapPin size={16} color="var(--color-accent)" />
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 500, color: 'var(--color-ink)', margin: 0 }}>
              Delivery Destination & Address
            </h2>
          </div>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-ink-2)', margin: 0, lineHeight: 1.7 }}>
            {order.addressLine1 || 'In-store collection'}
            {order.addressLine2 && <><br />{order.addressLine2}</>}
            {(order.city || order.state) && <><br />{order.city}, {order.state} – {order.pinCode}</>}
          </p>
          {order.orderNotes && (
            <div style={{ marginTop: 12, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <MessageSquare size={13} color="var(--color-muted)" style={{ marginTop: 2, flexShrink: 0 }} />
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--color-muted)', margin: 0, fontStyle: 'italic' }}>
                Note: {order.orderNotes}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Order Items */}
      <div style={{ background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius: 'var(--radius-card)', overflow: 'hidden', marginBottom: 24 }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--color-rule)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 500, color: 'var(--color-ink)', margin: 0 }}>
            Order Items · {order.items?.length} product{order.items?.length !== 1 ? 's' : ''}
          </h2>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-rule)' }}>
              {['Product', 'SKU', 'Unit Price', 'Qty', 'Subtotal'].map(h => (
                <th key={h} style={{ padding: '10px 24px', textAlign: 'left', fontFamily: 'var(--font-body)', fontSize: '0.72rem', fontWeight: 600, color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {order.items?.map(item => (
              <tr key={item.id} style={{ borderBottom: '1px solid var(--color-rule)' }}>
                <td style={{ padding: '14px 24px', fontFamily: 'var(--font-body)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-ink)' }}>
                  {item.productNameSnapshot}
                </td>
                <td style={{ padding: '14px 24px', fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--color-muted)' }}>
                  {item.skuSnapshot}
                </td>
                <td style={{ padding: '14px 24px', fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-ink-2)' }}>
                  {formatCurrency(item.unitPrice)}
                </td>
                <td style={{ padding: '14px 24px', fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-ink-2)', textAlign: 'center' }}>
                  {item.quantity}
                </td>
                <td style={{ padding: '14px 24px', fontFamily: 'var(--font-body)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-ink)' }}>
                  {formatCurrency(item.subtotal)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ background: 'var(--color-paper-2)' }}>
              <td colSpan={4} style={{ padding: '14px 24px', fontFamily: 'var(--font-body)', fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-ink-2)', textAlign: 'right' }}>
                Grand Total
              </td>
              <td style={{ padding: '14px 24px', fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 500, color: 'var(--color-ink)' }}>
                {formatCurrency(order.totalAmount)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Cancel Confirm */}
      <ConfirmDialog
        open={confirmCancel}
        danger
        title="Cancel this order?"
        message={`Order ${order.orderReference} will be cancelled and all stock will be restored immediately.`}
        confirmLabel="Yes, cancel order"
        onConfirm={handleCancel}
        onCancel={() => setConfirmCancel(false)}
      />
    </div>
  )
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
      <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--color-muted)', minWidth: 52, flexShrink: 0 }}>{label}</span>
      <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-ink)' }}>{value}</span>
    </div>
  )
}
