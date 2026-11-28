import { useEffect, useState, useCallback } from 'react'
import { orderService } from '../services/orderService'
import { exportService } from '../services/exportService'
import OrderTable from '../components/OrderTable'
import LoadingState from '../components/LoadingState'
import { Search, Download } from 'lucide-react'

const STATUSES = ['ALL', 'PLACED', 'PACKED', 'SHIPPED', 'CANCELLED']

export default function Orders() {
  const [orders, setOrders]   = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch]   = useState('')
  const [status, setStatus]   = useState('ALL')
  const [error, setError]     = useState(null)

  const fetchOrders = useCallback(() => {
    setLoading(true)
    setError(null)
    const params = {}
    if (status !== 'ALL') params.status = status
    if (search.trim())    params.ref    = search.trim()
    orderService.getAll(params)
      .then(setOrders)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [status, search])

  useEffect(() => {
    const delay = setTimeout(fetchOrders, 300)
    return () => clearTimeout(delay)
  }, [fetchOrders])

  const handleExportCsv = () => {
    const url = exportService.getOrdersCsvUrl({ status, ref: search })
    exportService.downloadFile(url, `orders_export_${new Date().toISOString().slice(0, 10)}.csv`)
  }

  return (
    <div className="page-enter" style={{ padding: '40px', maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.8rem, 3vw, 2.6rem)',
            fontWeight: 500,
            letterSpacing: '-0.03em',
            color: 'var(--color-ink)',
            margin: '0 0 6px',
          }}>
            Orders Management
          </h1>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--color-muted)', margin: 0 }}>
            {orders.length} order{orders.length !== 1 ? 's' : ''} {status !== 'ALL' ? `· Status: ${status}` : ''} · Track delivery destinations, customer info, and status
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="kiln-btn-secondary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 18px', fontSize: '0.84rem' }}
        >
          <Download size={15} />
          Export Orders (CSV)
        </button>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: '1 1 300px' }}>
          <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted)', pointerEvents: 'none' }} />
          <input
            className="kiln-input"
            style={{ paddingLeft: 42 }}
            placeholder="Search by order reference, customer, or city…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {/* Status filter */}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {STATUSES.map(s => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              style={{
                padding: '8px 16px',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--color-rule)',
                background: status === s ? 'var(--color-ink)' : 'transparent',
                color: status === s ? 'var(--color-paper)' : 'var(--color-ink-2)',
                fontFamily: 'var(--font-body)',
                fontSize: '0.82rem',
                fontWeight: status === s ? 500 : 400,
                cursor: 'pointer',
                transition: 'all var(--dur-short) var(--ease-out)',
              }}
            >
              {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {error ? (
        <div style={{ padding: 24, background: 'oklch(72% 0.15 27 / 0.08)', borderRadius: 12, color: 'var(--color-error)', fontFamily: 'var(--font-body)', fontSize: '0.875rem' }}>
          {error}
        </div>
      ) : loading ? (
        <LoadingState message="Loading orders…" />
      ) : (
        <div style={{ background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius: 'var(--radius-card)', overflow: 'hidden' }}>
          <OrderTable orders={orders} />
        </div>
      )}
    </div>
  )
}
