import { useNavigate } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import { formatCurrency } from '../utils/formatCurrency'
import { formatDateShort } from '../utils/formatDate'
import { ExternalLink, User, MapPin } from 'lucide-react'
import EmptyState from './EmptyState'

export default function OrderTable({ orders }) {
  const navigate = useNavigate()

  if (!orders || orders.length === 0) {
    return <EmptyState title="No orders found" message="No orders match your current filters. Try adjusting your search." />
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid var(--color-rule)' }}>
            {['Order Ref', 'Customer', 'Delivery Place', 'Date', 'Items', 'Total', 'Status', ''].map(h => (
              <th key={h} style={{
                padding: '12px 18px',
                textAlign: h === 'Items' ? 'center' : 'left',
                fontFamily: 'var(--font-body)',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--color-muted)',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((order, idx) => {
            // Determine delivery location string
            const place = order.city && order.state
              ? `${order.city}, ${order.state}`
              : order.city
              ? order.city
              : order.addressLine1
              ? order.addressLine1
              : 'Store Counter / In-Store'

            return (
              <tr
                key={order.id}
                style={{
                  borderBottom: '1px solid var(--color-rule)',
                  background: idx % 2 === 0 ? 'transparent' : 'oklch(96.5% 0.014 80 / 0.4)',
                  cursor: 'pointer',
                  transition: 'background var(--dur-micro) var(--ease-out)',
                }}
                onClick={() => navigate(`/orders/${order.id}`)}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-paper-2)'}
                onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 0 ? 'transparent' : 'oklch(96.5% 0.014 80 / 0.4)'}
              >
                {/* Order Reference */}
                <td style={{ padding: '14px 18px', fontFamily: 'var(--font-body)', fontSize: '0.84rem', fontWeight: 600, color: 'var(--color-ink)', whiteSpace: 'nowrap' }}>
                  {order.orderReference}
                </td>

                {/* Customer */}
                <td style={{ padding: '14px 18px', fontFamily: 'var(--font-body)', fontSize: '0.84rem', color: 'var(--color-ink-2)', whiteSpace: 'nowrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <User size={13} color="var(--color-muted)" />
                    <span style={{ fontWeight: 500 }}>{order.customerName || 'Store Walk-in'}</span>
                  </div>
                </td>

                {/* Delivery Place / Destination */}
                <td style={{ padding: '14px 18px', fontFamily: 'var(--font-body)', fontSize: '0.84rem', color: 'var(--color-ink)', whiteSpace: 'nowrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <MapPin size={13} color="var(--color-accent)" style={{ flexShrink: 0 }} />
                    <span style={{ fontWeight: 500, color: 'var(--color-ink)' }}>{place}</span>
                  </div>
                </td>

                {/* Date */}
                <td style={{ padding: '14px 18px', fontFamily: 'var(--font-body)', fontSize: '0.82rem', color: 'var(--color-muted)', whiteSpace: 'nowrap' }}>
                  {formatDateShort(order.createdAt)}
                </td>

                {/* Items count */}
                <td style={{ padding: '14px 18px', fontFamily: 'var(--font-body)', fontSize: '0.84rem', color: 'var(--color-ink-2)', textAlign: 'center' }}>
                  {order.items?.length ?? 0}
                </td>

                {/* Total amount */}
                <td style={{ padding: '14px 18px', fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 500, color: 'var(--color-ink)', whiteSpace: 'nowrap' }}>
                  {formatCurrency(order.totalAmount)}
                </td>

                {/* Status */}
                <td style={{ padding: '14px 18px' }}>
                  <StatusBadge status={order.status} size="sm" />
                </td>

                {/* Action */}
                <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                  <button
                    onClick={e => { e.stopPropagation(); navigate(`/orders/${order.id}`) }}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 4,
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: 'var(--color-accent)', fontFamily: 'var(--font-body)',
                      fontSize: '0.8rem', fontWeight: 500, padding: 0,
                      transition: 'opacity 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.opacity = '0.7'}
                    onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                  >
                    Details <ExternalLink size={12} />
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
