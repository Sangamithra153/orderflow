import { useEffect, useState, useMemo } from 'react'
import { analyticsService } from '../services/analyticsService'
import { exportService } from '../services/exportService'
import LoadingState from '../components/LoadingState'
import { formatCurrency } from '../utils/formatCurrency'
import {
  TrendingUp,
  DollarSign,
  ShoppingBag,
  PackageCheck,
  Percent,
  Download,
  Calendar,
  Sparkles,
  BarChart3,
  Award,
  AlertOctagon
} from 'lucide-react'

export default function Analytics() {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [revenuePeriod, setRevenuePeriod] = useState('daily') // 'daily' | 'weekly' | 'monthly'
  const [activeTooltip, setActiveTooltip] = useState(null)

  useEffect(() => {
    analyticsService.getOverview()
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const handleExportCsv = () => {
    const url = exportService.getAnalyticsCsvUrl()
    exportService.downloadFile(url, `analytics_report_${new Date().toISOString().slice(0, 10)}.csv`)
  }

  const revenuePoints = useMemo(() => {
    if (!data) return []
    if (revenuePeriod === 'daily') return data.dailyRevenue || []
    if (revenuePeriod === 'weekly') return data.weeklyRevenue || []
    return data.monthlyRevenue || []
  }, [data, revenuePeriod])

  const maxRevenue = useMemo(() => {
    if (!revenuePoints.length) return 1
    const max = Math.max(...revenuePoints.map(p => Number(p.revenue || 0)))
    return max > 0 ? max : 1000
  }, [revenuePoints])

  const maxOrderTrend = useMemo(() => {
    if (!data?.orderTrends?.length) return 1
    const max = Math.max(...data.orderTrends.map(t => t.totalCount || 0))
    return max > 0 ? max : 5
  }, [data])

  if (loading) return <LoadingState message="Crunching store analytics & revenue metrics…" />

  if (error) {
    return (
      <div className="page-enter" style={{ padding: '40px', maxWidth: 1200 }}>
        <div style={{ padding: 24, background: 'oklch(72% 0.15 27 / 0.08)', borderRadius: 12, color: 'var(--color-error)', fontFamily: 'var(--font-body)' }}>
          {error}
        </div>
      </div>
    )
  }

  const {
    totalRevenue = 0,
    totalOrders = 0,
    averageOrderValue = 0,
    totalUnitsSold = 0,
    cancellationRate = 0,
    cancelledOrdersCount = 0,
    orderTrends = [],
    topProducts = [],
    cancellationStats = {}
  } = data || {}

  const kpis = [
    {
      title: 'Net Revenue',
      value: formatCurrency(totalRevenue),
      subtitle: 'Excludes cancelled orders',
      icon: DollarSign,
      color: 'var(--color-accent)',
      bg: 'oklch(50% 0.16 58 / 0.08)'
    },
    {
      title: 'Total Orders',
      value: totalOrders,
      subtitle: 'All customer phone orders',
      icon: ShoppingBag,
      color: 'oklch(55% 0.15 230)',
      bg: 'oklch(55% 0.15 230 / 0.08)'
    },
    {
      title: 'Average Order Value',
      value: formatCurrency(averageOrderValue),
      subtitle: 'Revenue per active order',
      icon: TrendingUp,
      color: 'var(--color-success)',
      bg: 'oklch(76% 0.13 150 / 0.08)'
    },
    {
      title: 'Units Fulfilled',
      value: totalUnitsSold,
      subtitle: 'Total products sold',
      icon: PackageCheck,
      color: 'var(--color-ink-2)',
      bg: 'var(--color-paper-2)'
    },
    {
      title: 'Cancellation Rate',
      value: `${cancellationRate}%`,
      subtitle: `${cancelledOrdersCount} cancelled orders`,
      icon: Percent,
      color: cancellationRate > 20 ? 'var(--color-error)' : 'var(--color-warning)',
      bg: cancellationRate > 20 ? 'oklch(72% 0.15 27 / 0.08)' : 'oklch(78% 0.14 70 / 0.08)'
    }
  ]

  return (
    <div className="page-enter" style={{ padding: '40px', maxWidth: 1200 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: 'oklch(50% 0.16 58 / 0.1)',
              color: 'var(--color-accent)',
              padding: '3px 10px',
              borderRadius: 'var(--radius-pill)',
              fontSize: '0.72rem',
              fontWeight: 600,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}>
              <Sparkles size={13} /> Business Intelligence
            </span>
          </div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.8rem, 3vw, 2.6rem)',
            fontWeight: 500,
            letterSpacing: '-0.03em',
            color: 'var(--color-ink)',
            margin: '0 0 6px',
          }}>
            Analytics & Reports
          </h1>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--color-muted)', margin: 0 }}>
            Revenue performance, order volume trends, and product velocity calculated from MySQL transactions.
          </p>
        </div>

        <button
          onClick={handleExportCsv}
          className="kiln-btn-secondary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 18px', fontSize: '0.84rem' }}
        >
          <Download size={15} />
          Export Report (CSV)
        </button>
      </div>

      {/* KPI Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 16,
        marginBottom: 36
      }}>
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div
              key={kpi.title}
              style={{
                background: 'var(--color-paper)',
                border: '1px solid var(--color-rule)',
                borderRadius: 'var(--radius-card)',
                padding: '22px 20px',
                display: 'flex',
                flexDirection: 'column',
                transition: 'border-color var(--dur-short) var(--ease-out)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-muted)' }}>
                  {kpi.title}
                </span>
                <div style={{
                  width: 32, height: 32, borderRadius: 8, background: kpi.bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Icon size={16} color={kpi.color} strokeWidth={2} />
                </div>
              </div>

              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.9rem',
                fontWeight: 500,
                color: 'var(--color-ink)',
                lineHeight: 1,
                marginBottom: 6
              }}>
                {kpi.value}
              </div>

              <div style={{
                fontFamily: 'var(--font-body)',
                fontSize: '0.72rem',
                color: 'var(--color-muted)',
                marginTop: 'auto'
              }}>
                {kpi.subtitle}
              </div>
            </div>
          )
        })}
      </div>

      {/* Two Column Section: Revenue Analytics & Order Trends */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(480px, 1fr))', gap: 24, marginBottom: 36 }}>

        {/* Revenue Analytics Chart Card */}
        <div style={{
          background: 'var(--color-paper)',
          border: '1px solid var(--color-rule)',
          borderRadius: 'var(--radius-card)',
          padding: 24,
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 500, color: 'var(--color-ink)', margin: '0 0 2px' }}>
                Revenue Velocity
              </h2>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', color: 'var(--color-muted)', margin: 0 }}>
                Historical revenue trajectory ({revenuePeriod})
              </p>
            </div>

            {/* Period Selector Tabs */}
            <div style={{
              display: 'flex',
              background: 'var(--color-paper-2)',
              borderRadius: 'var(--radius-pill)',
              padding: 3,
              border: '1px solid var(--color-rule)'
            }}>
              {['daily', 'weekly', 'monthly'].map((p) => (
                <button
                  key={p}
                  onClick={() => setRevenuePeriod(p)}
                  style={{
                    padding: '5px 12px',
                    borderRadius: 'var(--radius-pill)',
                    border: 'none',
                    background: revenuePeriod === p ? 'var(--color-ink)' : 'transparent',
                    color: revenuePeriod === p ? 'var(--color-paper)' : 'var(--color-ink-2)',
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.75rem',
                    fontWeight: revenuePeriod === p ? 500 : 400,
                    cursor: 'pointer',
                    textTransform: 'capitalize',
                    transition: 'all var(--dur-short) var(--ease-out)'
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* SVG Bar Chart */}
          <div style={{ flex: 1, minHeight: 220, position: 'relative' }}>
            {revenuePoints.length === 0 ? (
              <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-muted)', fontFamily: 'var(--font-body)', fontSize: '0.85rem' }}>
                No revenue records in this timeframe.
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, height: 190, paddingTop: 30, paddingBottom: 24 }}>
                {revenuePoints.map((pt, idx) => {
                  const val = Number(pt.revenue || 0)
                  const heightPercent = Math.max((val / maxRevenue) * 100, 6)
                  const isHovered = activeTooltip === `rev-${idx}`

                  return (
                    <div
                      key={pt.label || idx}
                      style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        height: '100%',
                        justifyContent: 'flex-end',
                        position: 'relative'
                      }}
                      onMouseEnter={() => setActiveTooltip(`rev-${idx}`)}
                      onMouseLeave={() => setActiveTooltip(null)}
                    >
                      {/* Tooltip */}
                      {isHovered && (
                        <div style={{
                          position: 'absolute',
                          bottom: `${heightPercent + 10}%`,
                          background: 'var(--color-ink)',
                          color: 'var(--color-paper)',
                          padding: '4px 8px',
                          borderRadius: 6,
                          fontSize: '0.7rem',
                          fontFamily: 'var(--font-body)',
                          whiteSpace: 'nowrap',
                          pointerEvents: 'none',
                          zIndex: 10,
                          boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                        }}>
                          {formatCurrency(val)} ({pt.orderCount} orders)
                        </div>
                      )}

                      {/* Bar */}
                      <div style={{
                        width: '100%',
                        maxWidth: 36,
                        height: `${heightPercent}%`,
                        background: isHovered ? 'var(--color-accent-hover)' : 'var(--color-accent)',
                        borderRadius: '6px 6px 2px 2px',
                        transition: 'all var(--dur-short) var(--ease-out)',
                        cursor: 'pointer'
                      }} />

                      {/* Label */}
                      <span style={{
                        position: 'absolute',
                        bottom: 0,
                        fontSize: '0.68rem',
                        fontFamily: 'var(--font-body)',
                        color: 'var(--color-muted)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        maxWidth: 60
                      }}>
                        {pt.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Order Trends Chart Card */}
        <div style={{
          background: 'var(--color-paper)',
          border: '1px solid var(--color-rule)',
          borderRadius: 'var(--radius-card)',
          padding: 24,
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 500, color: 'var(--color-ink)', margin: '0 0 2px' }}>
                Order Volume & Pipeline
              </h2>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', color: 'var(--color-muted)', margin: 0 }}>
                Order intake and fulfilment distribution over time
              </p>
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {[
                { label: 'Placed', color: 'var(--color-accent)' },
                { label: 'Packed', color: 'oklch(55% 0.15 230)' },
                { label: 'Shipped', color: 'var(--color-success)' },
                { label: 'Cancelled', color: 'var(--color-muted)' }
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', fontFamily: 'var(--font-body)', color: 'var(--color-muted)' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: item.color }} />
                  {item.label}
                </div>
              ))}
            </div>
          </div>

          {/* Stacked Visual Bar Representation */}
          <div style={{ flex: 1, minHeight: 220, position: 'relative' }}>
            {orderTrends.length === 0 ? (
              <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-muted)', fontFamily: 'var(--font-body)', fontSize: '0.85rem' }}>
                No order volume data available.
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, height: 190, paddingTop: 30, paddingBottom: 24 }}>
                {orderTrends.map((trend, idx) => {
                  const total = trend.totalCount || 0
                  const heightPercent = Math.max((total / maxOrderTrend) * 100, 8)
                  const isHovered = activeTooltip === `trend-${idx}`

                  return (
                    <div
                      key={trend.label || idx}
                      style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        height: '100%',
                        justifyContent: 'flex-end',
                        position: 'relative'
                      }}
                      onMouseEnter={() => setActiveTooltip(`trend-${idx}`)}
                      onMouseLeave={() => setActiveTooltip(null)}
                    >
                      {isHovered && (
                        <div style={{
                          position: 'absolute',
                          bottom: `${heightPercent + 10}%`,
                          background: 'var(--color-ink)',
                          color: 'var(--color-paper)',
                          padding: '6px 10px',
                          borderRadius: 6,
                          fontSize: '0.7rem',
                          fontFamily: 'var(--font-body)',
                          whiteSpace: 'nowrap',
                          pointerEvents: 'none',
                          zIndex: 10,
                          lineHeight: 1.4
                        }}>
                          <div><strong>{trend.label}</strong> ({total} total)</div>
                          <div>Placed: {trend.placedCount} · Packed: {trend.packedCount}</div>
                          <div>Shipped: {trend.shippedCount} · Cancelled: {trend.cancelledCount}</div>
                        </div>
                      )}

                      {/* Composite Multi-Segment Bar */}
                      <div style={{
                        width: '100%',
                        maxWidth: 36,
                        height: `${heightPercent}%`,
                        borderRadius: '6px 6px 2px 2px',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column-reverse',
                        background: 'var(--color-paper-2)',
                        border: '1px solid var(--color-rule)'
                      }}>
                        {trend.placedCount > 0 && (
                          <div style={{ flex: trend.placedCount, background: 'var(--color-accent)' }} />
                        )}
                        {trend.packedCount > 0 && (
                          <div style={{ flex: trend.packedCount, background: 'oklch(55% 0.15 230)' }} />
                        )}
                        {trend.shippedCount > 0 && (
                          <div style={{ flex: trend.shippedCount, background: 'var(--color-success)' }} />
                        )}
                        {trend.cancelledCount > 0 && (
                          <div style={{ flex: trend.cancelledCount, background: 'var(--color-muted)' }} />
                        )}
                      </div>

                      <span style={{
                        position: 'absolute',
                        bottom: 0,
                        fontSize: '0.68rem',
                        fontFamily: 'var(--font-body)',
                        color: 'var(--color-muted)',
                        whiteSpace: 'nowrap'
                      }}>
                        {trend.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Two Column Layout: Top-Selling Products & Cancellation Analytics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 1.5fr) minmax(300px, 1fr)', gap: 24, alignItems: 'start' }}>

        {/* Top-Selling Products Card */}
        <div style={{
          background: 'var(--color-paper)',
          border: '1px solid var(--color-rule)',
          borderRadius: 'var(--radius-card)',
          padding: 24
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 500, color: 'var(--color-ink)', margin: '0 0 2px' }}>
                Best-Selling Products
              </h2>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', color: 'var(--color-muted)', margin: 0 }}>
                Ranked by total units sold from valid order items
              </p>
            </div>
            <Award size={18} color="var(--color-accent)" />
          </div>

          {topProducts.length === 0 ? (
            <div style={{ padding: 24, textAlign: 'center', color: 'var(--color-muted)', fontFamily: 'var(--font-body)' }}>
              No product sales recorded yet.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-rule)' }}>
                    {['Rank', 'Product', 'SKU', 'Units Sold', 'Revenue Generated'].map((h, i) => (
                      <th
                        key={h}
                        style={{
                          padding: '8px 12px',
                          textAlign: i >= 3 ? 'right' : 'left',
                          fontFamily: 'var(--font-body)',
                          fontSize: '0.7rem',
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
                  {topProducts.map((p, index) => (
                    <tr
                      key={p.sku || index}
                      style={{
                        borderBottom: '1px solid var(--color-rule)',
                        background: index === 0 ? 'oklch(50% 0.16 58 / 0.04)' : 'transparent'
                      }}
                    >
                      <td style={{ padding: '12px', fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 600, color: index === 0 ? 'var(--color-accent)' : 'var(--color-muted)' }}>
                        #{index + 1}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          {p.imageUrl && (
                            <img
                              src={p.imageUrl}
                              alt={p.name}
                              style={{ width: 32, height: 32, borderRadius: 6, objectFit: 'cover' }}
                              onError={e => { e.target.style.display = 'none' }}
                            />
                          )}
                          <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', fontWeight: 500, color: 'var(--color-ink)' }}>
                            {p.name}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '12px', fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--color-muted)' }}>
                        {p.sku}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'right', fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 500, color: 'var(--color-ink)' }}>
                        {p.unitsSold}
                      </td>
                      <td style={{ padding: '12px', textAlign: 'right', fontFamily: 'var(--font-body)', fontSize: '0.875rem', fontWeight: 600, color: 'var(--color-accent)' }}>
                        {formatCurrency(p.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Cancellation Analytics Card */}
        <div style={{
          background: 'var(--color-paper)',
          border: '1px solid var(--color-rule)',
          borderRadius: 'var(--radius-card)',
          padding: 24
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 500, color: 'var(--color-ink)', margin: '0 0 2px' }}>
                Cancellation Analytics
              </h2>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', color: 'var(--color-muted)', margin: 0 }}>
                Order cancellations and restock telemetry
              </p>
            </div>
            <AlertOctagon size={18} color="var(--color-warning)" />
          </div>

          <div style={{
            background: 'var(--color-paper-2)',
            borderRadius: 'var(--radius-card)',
            padding: '20px',
            marginBottom: 20,
            border: '1px solid var(--color-rule)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--color-muted)' }}>
                Overall Cancellation Rate
              </span>
              <span style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.8rem',
                fontWeight: 500,
                color: cancellationRate > 20 ? 'var(--color-error)' : 'var(--color-warning)'
              }}>
                {cancellationRate}%
              </span>
            </div>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', color: 'var(--color-muted)', margin: 0 }}>
              {cancelledOrdersCount} out of {totalOrders} recorded orders cancelled with stock successfully restored.
            </p>
          </div>

          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 500, color: 'var(--color-ink)', margin: '0 0 12px' }}>
            Cancellation Trends (Recent Days)
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {cancellationStats?.cancellationTrends?.length ? (
              cancellationStats.cancellationTrends.map((t, i) => (
                <div
                  key={t.label || i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: t.orderCount > 0 ? 'oklch(72% 0.15 27 / 0.05)' : 'transparent',
                    border: '1px solid var(--color-rule)',
                    fontSize: '0.78rem',
                    fontFamily: 'var(--font-body)'
                  }}
                >
                  <span style={{ color: 'var(--color-ink)' }}>{t.label}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ color: 'var(--color-muted)' }}>{t.orderCount} cancelled</span>
                    <span style={{ fontWeight: 600, color: t.orderCount > 0 ? 'var(--color-error)' : 'var(--color-muted)' }}>
                      {formatCurrency(t.revenue)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ color: 'var(--color-muted)', fontSize: '0.8rem', fontFamily: 'var(--font-body)' }}>
                No recent cancellation trends recorded.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
