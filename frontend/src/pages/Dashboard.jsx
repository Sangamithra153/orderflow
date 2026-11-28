import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { orderService } from '../services/orderService'
import StatCard from '../components/StatCard'
import StatusBadge from '../components/StatusBadge'
import OrderTable from '../components/OrderTable'
import LoadingState from '../components/LoadingState'
import { formatCurrency } from '../utils/formatCurrency'
import { formatDate } from '../utils/formatDate'
import {
  ShoppingBag, Package, Truck, XCircle,
  ClipboardList, Archive, TrendingUp, AlertTriangle, Plus
} from 'lucide-react'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    orderService.getDashboard()
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingState message="Loading dashboard…" />
  if (error) return (
    <div style={{ padding: '48px 40px', color: 'var(--color-error)', fontFamily: 'var(--font-body)' }}>
      <AlertTriangle size={20} style={{ marginBottom: 8 }} />
      <p>{error}</p>
      <p style={{ fontSize: '0.8rem', color: 'var(--color-muted)' }}>Make sure the backend is running on port 8080.</p>
    </div>
  )

  const stats = [
    { label: 'Total Orders',    value: data.totalOrders,    icon: ClipboardList },
    { label: 'Placed',          value: data.placedOrders,   icon: ShoppingBag },
    { label: 'Packed',          value: data.packedOrders,   icon: Package },
    { label: 'Shipped',         value: data.shippedOrders,  icon: Truck },
    { label: 'Cancelled',       value: data.cancelledOrders,icon: XCircle },
  ]

  return (
    <div className="page-enter" style={{ padding: '40px', maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ marginBottom: 36 }}>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(1.8rem, 3vw, 2.6rem)',
          fontWeight: 500,
          letterSpacing: '-0.03em',
          color: 'var(--color-ink)',
          margin: '0 0 6px',
        }}>
          Operations Overview
        </h1>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--color-muted)', margin: 0 }}>
          Live figures from the database — {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Order Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
        {stats.map(s => <StatCard key={s.label} {...s} accent={s.label === 'Total Orders'} />)}
      </div>

      {/* Inventory Overview */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, marginBottom: 40 }}>
        <StatCard label="Total Products" value={data.totalProducts} icon={Archive} />
        <StatCard label="Total Stock" value={data.totalStock} icon={TrendingUp} />
        <StatCard label="Low Stock" value={data.lowStockProducts} icon={AlertTriangle} sub="≤5 units" />
        <StatCard label="Out of Stock" value={data.outOfStockProducts} icon={XCircle} />
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: 40, display: 'flex', gap: 12 }}>
        <button className="kiln-btn-primary" onClick={() => navigate('/create-order')}>
          <Plus size={15} /> New Order
        </button>
        <button className="kiln-btn-ghost" onClick={() => navigate('/inventory')}>
          <Archive size={15} /> View Inventory
        </button>
      </div>

      {/* Recent Orders */}
      <div>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.3rem',
          fontWeight: 500,
          color: 'var(--color-ink)',
          marginBottom: 20,
          letterSpacing: '-0.02em',
        }}>
          Recent Orders
        </h2>
        <div style={{
          background: 'var(--color-paper)',
          border: '1px solid var(--color-rule)',
          borderRadius: 'var(--radius-card)',
          overflow: 'hidden',
        }}>
          <OrderTable orders={data.recentOrders} />
        </div>
        {data.recentOrders?.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <button
              className="kiln-btn-ghost"
              onClick={() => navigate('/orders')}
              style={{ fontSize: '0.84rem' }}
            >
              View all orders →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
