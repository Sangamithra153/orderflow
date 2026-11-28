import { useEffect, useState, useMemo } from 'react'
import { productService } from '../services/productService'
import { exportService } from '../services/exportService'
import LoadingState from '../components/LoadingState'
import { formatCurrency } from '../utils/formatCurrency'
import {
  Search,
  Download,
  Sparkles,
  SlidersHorizontal,
  AlertTriangle,
  Flame,
  CheckCircle2,
  Package,
  Layers,
  ArrowUpRight
} from 'lucide-react'

export default function Inventory() {
  const [products, setProducts]                   = useState([])
  const [recommendationsData, setRecommendationsData] = useState(null)
  const [loading, setLoading]                     = useState(true)
  const [recLoading, setRecLoading]               = useState(false)
  const [error, setError]                         = useState(null)
  const [search, setSearch]                       = useState('')
  const [activeTab, setActiveTab]                 = useState('all') // 'all' | 'restock'

  // Configurable thresholds
  const [reorderTarget, setReorderTarget]         = useState(20)
  const [lowStockThreshold, setLowStockThreshold] = useState(5)

  useEffect(() => {
    Promise.all([
      productService.getInventory(),
      productService.getRecommendations(reorderTarget, lowStockThreshold)
    ])
      .then(([inv, recs]) => {
        setProducts(inv)
        setRecommendationsData(recs)
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  // Refetch recommendations when thresholds change
  const refreshRecommendations = (target, threshold) => {
    setRecLoading(true)
    productService.getRecommendations(target, threshold)
      .then(setRecommendationsData)
      .catch(() => {})
      .finally(() => setRecLoading(false))
  }

  const handleTargetChange = (newTarget) => {
    const val = Math.max(1, parseInt(newTarget, 10) || 1)
    setReorderTarget(val)
    refreshRecommendations(val, lowStockThreshold)
  }

  const handleThresholdChange = (newThreshold) => {
    const val = Math.max(0, parseInt(newThreshold, 10) || 0)
    setLowStockThreshold(val)
    refreshRecommendations(reorderTarget, val)
  }

  const handleExportCsv = () => {
    const url = exportService.getInventoryCsvUrl()
    exportService.downloadFile(url, `inventory_export_${new Date().toISOString().slice(0, 10)}.csv`)
  }

  const filteredProducts = useMemo(() => {
    if (!search.trim()) return products
    const q = search.toLowerCase()
    return products.filter(p => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
  }, [products, search])

  const filteredRecommendations = useMemo(() => {
    const recs = recommendationsData?.recommendations || []
    if (!search.trim()) return recs
    const q = search.toLowerCase()
    return recs.filter(r => r.name.toLowerCase().includes(q) || r.sku.toLowerCase().includes(q))
  }, [recommendationsData, search])

  const totalStock    = products.reduce((s, p) => s + p.stockQuantity, 0)
  const lowCount      = products.filter(p => p.stockQuantity > 0 && p.stockQuantity <= lowStockThreshold).length
  const outCount      = products.filter(p => p.stockQuantity === 0).length
  const healthyCount  = products.filter(p => p.stockQuantity > lowStockThreshold).length

  return (
    <div className="page-enter" style={{ padding: '40px', maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', fontWeight: 500, letterSpacing: '-0.03em', color: 'var(--color-ink)', margin: '0 0 6px' }}>
            Inventory Management
          </h1>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--color-muted)', margin: 0 }}>
            {products.length} products · {totalStock} total units in stock · {lowCount} low stock · {outCount} out of stock
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="kiln-btn-secondary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 18px', fontSize: '0.84rem' }}
        >
          <Download size={15} />
          Export Inventory (CSV)
        </button>
      </div>

      {/* Summary chips */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 24, flexWrap: 'wrap' }}>
        {[
          { label: `${products.length} Products`, color: 'var(--color-muted)' },
          { label: `${totalStock} Units Total`, color: 'var(--color-muted)' },
          { label: `${healthyCount} Healthy`, color: 'var(--color-success)' },
          { label: `${lowCount} Low Stock (≤${lowStockThreshold})`, color: 'var(--color-warning)' },
          { label: `${outCount} Out of Stock`, color: 'var(--color-error)' },
        ].map(c => (
          <span key={c.label} style={{
            fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 500,
            padding: '5px 14px',
            borderRadius: 'var(--radius-pill)',
            border: '1px solid var(--color-rule)',
            color: c.color,
            background: 'var(--color-paper)',
          }}>{c.label}</span>
        ))}
      </div>

      {/* Tabs & Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        {/* Navigation Tabs */}
        <div style={{
          display: 'flex',
          background: 'var(--color-paper-2)',
          borderRadius: 'var(--radius-pill)',
          padding: 3,
          border: '1px solid var(--color-rule)'
        }}>
          <button
            onClick={() => setActiveTab('all')}
            style={{
              padding: '7px 16px',
              borderRadius: 'var(--radius-pill)',
              border: 'none',
              background: activeTab === 'all' ? 'var(--color-ink)' : 'transparent',
              color: activeTab === 'all' ? 'var(--color-paper)' : 'var(--color-ink-2)',
              fontFamily: 'var(--font-body)',
              fontSize: '0.82rem',
              fontWeight: activeTab === 'all' ? 500 : 400,
              cursor: 'pointer',
              transition: 'all var(--dur-short) var(--ease-out)'
            }}
          >
            All Products ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('restock')}
            style={{
              padding: '7px 16px',
              borderRadius: 'var(--radius-pill)',
              border: 'none',
              background: activeTab === 'restock' ? 'var(--color-ink)' : 'transparent',
              color: activeTab === 'restock' ? 'var(--color-paper)' : 'var(--color-ink-2)',
              fontFamily: 'var(--font-body)',
              fontSize: '0.82rem',
              fontWeight: activeTab === 'restock' ? 500 : 400,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transition: 'all var(--dur-short) var(--ease-out)'
            }}
          >
            <Sparkles size={13} color={activeTab === 'restock' ? 'var(--color-accent)' : 'var(--color-muted)'} />
            Smart Restock Recommendations
            {(recommendationsData?.recommendations?.length || 0) > 0 && (
              <span style={{
                background: 'var(--color-accent)',
                color: 'var(--color-accent-ink)',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.68rem',
                fontWeight: 600,
                padding: '1px 6px',
                marginLeft: 2
              }}>
                {recommendationsData?.recommendations?.length}
              </span>
            )}
          </button>
        </div>

        {/* Search Input */}
        <div style={{ maxWidth: 320, width: '100%', position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted)', pointerEvents: 'none' }} />
          <input
            className="kiln-input"
            style={{ paddingLeft: 42 }}
            placeholder={activeTab === 'all' ? "Filter inventory by name or SKU…" : "Filter recommendations…"}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <LoadingState message="Loading inventory…" />
      ) : error ? (
        <div style={{ color: 'var(--color-error)', fontFamily: 'var(--font-body)', padding: 24 }}>{error}</div>
      ) : activeTab === 'all' ? (
        /* ── All Products Standard Table ── */
        <div style={{ background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius: 'var(--radius-card)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--color-rule)' }}>
                {['', 'Product', 'SKU', 'Price', 'Stock Level', 'Status'].map(h => (
                  <th key={h} style={{ padding: '12px 20px', textAlign: h === 'Stock Level' ? 'center' : 'left', fontFamily: 'var(--font-body)', fontSize: '0.72rem', fontWeight: 600, color: 'var(--color-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product, idx) => {
                const isOOS  = product.stockQuantity === 0
                const isLow  = product.stockQuantity > 0 && product.stockQuantity <= lowStockThreshold
                const statusLabel = isOOS ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'
                const statusColor = isOOS ? 'var(--color-error)' : isLow ? 'var(--color-warning)' : 'var(--color-success)'
                const statusBg    = isOOS ? 'oklch(72% 0.15 27 / 0.1)' : isLow ? 'oklch(78% 0.14 70 / 0.12)' : 'oklch(76% 0.13 150 / 0.1)'
                return (
                  <tr key={product.id} style={{ borderBottom: '1px solid var(--color-rule)', background: idx % 2 ? 'var(--color-paper-2)' : 'transparent' }}>
                    <td style={{ padding: '14px 20px', width: 60 }}>
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover', display: 'block', background: 'var(--color-paper-2)' }}
                        onError={e => { e.target.style.display = 'none' }}
                      />
                    </td>
                    <td style={{ padding: '14px 20px', fontFamily: 'var(--font-body)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-ink)' }}>
                      {product.name}
                    </td>
                    <td style={{ padding: '14px 20px', fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--color-muted)' }}>
                      {product.sku}
                    </td>
                    <td style={{ padding: '14px 20px', fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-ink-2)' }}>
                      {formatCurrency(product.price)}
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'center' }}>
                      <span style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.25rem',
                        fontWeight: 500,
                        color: isOOS ? 'var(--color-error)' : isLow ? 'var(--color-warning)' : 'var(--color-ink)',
                      }}>
                        {product.stockQuantity}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        padding: '4px 12px',
                        borderRadius: 'var(--radius-pill)',
                        background: statusBg,
                        color: statusColor,
                        fontFamily: 'var(--font-body)',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                      }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: statusColor, flexShrink: 0 }} />
                        {statusLabel}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* ── Smart Restock Recommendations Section ── */
        <div>
          {/* Configurable Threshold Controls & Insights Bar */}
          <div style={{
            background: 'var(--color-paper)',
            border: '1px solid var(--color-rule)',
            borderRadius: 'var(--radius-card)',
            padding: '20px 24px',
            marginBottom: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <SlidersHorizontal size={15} color="var(--color-accent)" />
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 500, color: 'var(--color-ink)', margin: 0 }}>
                  Configurable Stock Intelligence Rules
                </h3>
              </div>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', color: 'var(--color-muted)', margin: 0 }}>
                Rule formula: <code style={{ background: 'var(--color-paper-2)', padding: '2px 6px', borderRadius: 4 }}>Suggested Restock = Reorder Target - Current Stock</code>
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <label style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--color-ink-2)' }}>
                  Reorder Target:
                </label>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={reorderTarget}
                  onChange={e => handleTargetChange(e.target.value)}
                  className="kiln-input"
                  style={{ width: 75, padding: '6px 10px', textAlign: 'center', fontSize: '0.85rem' }}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <label style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--color-ink-2)' }}>
                  Low Stock Threshold:
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={lowStockThreshold}
                  onChange={e => handleThresholdChange(e.target.value)}
                  className="kiln-input"
                  style={{ width: 65, padding: '6px 10px', textAlign: 'center', fontSize: '0.85rem' }}
                />
              </div>
            </div>
          </div>

          {/* Recommendations Table */}
          <div style={{ background: 'var(--color-paper)', border: '1px solid var(--color-rule)', borderRadius: 'var(--radius-card)', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-rule)', background: 'var(--color-paper-2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-ink)' }}>
                Products Requiring Restock (Current Stock &lt; {reorderTarget} units)
              </span>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.72rem', color: 'var(--color-muted)' }}>
                * Recommendations do not modify MySQL inventory counts
              </span>
            </div>

            {filteredRecommendations.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-muted)', fontFamily: 'var(--font-body)' }}>
                <CheckCircle2 size={32} color="var(--color-success)" style={{ margin: '0 auto 12px' }} />
                <p style={{ margin: 0, fontWeight: 500, color: 'var(--color-ink)' }}>All inventory is healthy!</p>
                <p style={{ margin: '4px 0 0', fontSize: '0.8rem' }}>Every product currently meets or exceeds the target of {reorderTarget} units.</p>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--color-rule)' }}>
                    {['Product', 'SKU', 'Current Stock', 'Stock Status', 'Target', 'Suggested Restock', 'Est. Restock Cost'].map((h, i) => (
                      <th
                        key={h}
                        style={{
                          padding: '12px 18px',
                          textAlign: i >= 4 ? 'right' : (i === 2 ? 'center' : 'left'),
                          fontFamily: 'var(--font-body)',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          color: 'var(--color-muted)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em'
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredRecommendations.map((r, idx) => {
                    const isOOS = r.stockStatus === 'OUT_OF_STOCK'
                    const statusColor = isOOS ? 'var(--color-error)' : 'var(--color-warning)'
                    const statusBg = isOOS ? 'oklch(72% 0.15 27 / 0.1)' : 'oklch(78% 0.14 70 / 0.12)'
                    const statusLabel = isOOS ? 'Out of Stock' : 'Low Stock'

                    return (
                      <tr key={r.productId || idx} style={{ borderBottom: '1px solid var(--color-rule)', background: idx % 2 ? 'var(--color-paper-2)' : 'transparent' }}>
                        <td style={{ padding: '14px 18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            {r.imageUrl && (
                              <img
                                src={r.imageUrl}
                                alt={r.name}
                                style={{ width: 38, height: 38, borderRadius: 8, objectFit: 'cover' }}
                                onError={e => { e.target.style.display = 'none' }}
                              />
                            )}
                            <div>
                              <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--color-ink)' }}>
                                {r.name}
                              </div>
                              <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.72rem', color: 'var(--color-muted)' }}>
                                Unit Price: {formatCurrency(r.unitPrice)}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '14px 18px', fontFamily: 'monospace', fontSize: '0.78rem', color: 'var(--color-muted)' }}>
                          {r.sku}
                        </td>
                        <td style={{ padding: '14px 18px', textAlign: 'center' }}>
                          <span style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: '1.2rem',
                            fontWeight: 600,
                            color: statusColor
                          }}>
                            {r.currentStock}
                          </span>
                        </td>
                        <td style={{ padding: '14px 18px' }}>
                          <span style={{
                            display: 'inline-flex', alignItems: 'center', gap: 5,
                            padding: '4px 10px',
                            borderRadius: 'var(--radius-pill)',
                            background: statusBg,
                            color: statusColor,
                            fontFamily: 'var(--font-body)',
                            fontSize: '0.72rem',
                            fontWeight: 600
                          }}>
                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: statusColor }} />
                            {statusLabel}
                          </span>
                        </td>
                        <td style={{ padding: '14px 18px', textAlign: 'right', fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--color-muted)' }}>
                          {r.reorderTarget}
                        </td>
                        <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                          <span style={{
                            fontFamily: 'var(--font-display)',
                            fontSize: '1.25rem',
                            fontWeight: 600,
                            color: 'var(--color-accent)',
                            background: 'oklch(50% 0.16 58 / 0.08)',
                            padding: '2px 10px',
                            borderRadius: 6
                          }}>
                            +{r.suggestedRestockQuantity}
                          </span>
                        </td>
                        <td style={{ padding: '14px 18px', textAlign: 'right', fontFamily: 'var(--font-body)', fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-ink)' }}>
                          {formatCurrency(r.estimatedRestockCost)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
