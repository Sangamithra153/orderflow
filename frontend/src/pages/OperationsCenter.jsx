import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { operationsService } from '../services/operationsService'
import LoadingState from '../components/LoadingState'
import { formatDate } from '../utils/formatDate'
import {
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Flame,
  ArrowRight,
  Clock,
  Sparkles,
  RefreshCw,
  Layers
} from 'lucide-react'

export default function OperationsCenter() {
  const navigate = useNavigate()
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [refreshing, setRefreshing] = useState(false)

  const loadData = () => {
    setRefreshing(true)
    operationsService.getSummary()
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => {
        setLoading(false)
        setRefreshing(false)
      })
  }

  useEffect(() => {
    loadData()
  }, [])

  if (loading) return <LoadingState message="Connecting to Operations Center…" />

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
    ordersAwaitingPacking = 0,
    ordersAwaitingShipment = 0,
    ordersShipped = 0,
    ordersCancelled = 0,
    lowStockProducts = 0,
    outOfStockProducts = 0,
    alerts = [],
    recentActivities = []
  } = data || {}

  const summaryCards = [
    {
      title: 'Awaiting Packing',
      count: ordersAwaitingPacking,
      subtitle: 'Placed orders to package',
      icon: Package,
      color: 'var(--color-accent)',
      bg: 'oklch(50% 0.16 58 / 0.08)',
      target: '/orders?status=PLACED'
    },
    {
      title: 'Ready for Shipment',
      count: ordersAwaitingShipment,
      subtitle: 'Packed, awaiting carrier dispatch',
      icon: Truck,
      color: 'oklch(55% 0.15 230)',
      bg: 'oklch(55% 0.15 230 / 0.08)',
      target: '/orders?status=PACKED'
    },
    {
      title: 'Dispatched & Shipped',
      count: ordersShipped,
      subtitle: 'Completed store shipments',
      icon: CheckCircle2,
      color: 'var(--color-success)',
      bg: 'oklch(76% 0.13 150 / 0.08)',
      target: '/orders?status=SHIPPED'
    },
    {
      title: 'Cancelled Orders',
      count: ordersCancelled,
      subtitle: 'Stock restored orders',
      icon: XCircle,
      color: 'var(--color-muted)',
      bg: 'var(--color-paper-2)',
      target: '/orders?status=CANCELLED'
    },
    {
      title: 'Low-Stock Alerts',
      count: lowStockProducts,
      subtitle: 'SKUs with ≤ 5 units left',
      icon: AlertTriangle,
      color: 'var(--color-warning)',
      bg: 'oklch(78% 0.14 70 / 0.08)',
      target: '/inventory'
    },
    {
      title: 'Out of Stock',
      count: outOfStockProducts,
      subtitle: 'SKUs requiring restocking',
      icon: Flame,
      color: 'var(--color-error)',
      bg: 'oklch(72% 0.15 27 / 0.08)',
      target: '/inventory'
    }
  ]

  const getActivityIcon = (type) => {
    switch (type) {
      case 'ORDER_CREATED':
        return <Package size={15} color="var(--color-accent)" />
      case 'ORDER_PACKED':
        return <Layers size={15} color="oklch(55% 0.15 230)" />
      case 'ORDER_SHIPPED':
        return <Truck size={15} color="var(--color-success)" />
      case 'ORDER_CANCELLED':
        return <XCircle size={15} color="var(--color-error)" />
      case 'STOCK_DEDUCTED':
        return <ArrowRight size={15} color="var(--color-muted)" />
      case 'STOCK_RESTORED':
        return <RefreshCw size={15} color="var(--color-success)" />
      default:
        return <Clock size={15} color="var(--color-muted)" />
    }
  }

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
              <Sparkles size={13} /> Live Store Operations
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
            Operations Center
          </h1>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--color-muted)', margin: 0 }}>
            Real-time command center for fulfilment tasks, actionable alerts, and staff activity.
          </p>
        </div>

        <button
          onClick={loadData}
          disabled={refreshing}
          className="kiln-btn-secondary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 16px', fontSize: '0.82rem' }}
        >
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
          {refreshing ? 'Refreshing…' : 'Refresh Telemetry'}
        </button>
      </div>

      {/* Operational Summary Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 16,
        marginBottom: 36
      }}>
        {summaryCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.title}
              onClick={() => navigate(card.target)}
              style={{
                background: 'var(--color-paper)',
                border: '1px solid var(--color-rule)',
                borderRadius: 'var(--radius-card)',
                padding: '20px 18px',
                cursor: 'pointer',
                transition: 'all var(--dur-short) var(--ease-out)',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--color-accent)'
                e.currentTarget.style.transform = 'translateY(-2px)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--color-rule)'
                e.currentTarget.style.transform = 'translateY(0)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', fontWeight: 500, color: 'var(--color-muted)' }}>
                  {card.title}
                </span>
                <div style={{
                  width: 32, height: 32, borderRadius: 8, background: card.bg,
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Icon size={16} color={card.color} strokeWidth={2} />
                </div>
              </div>

              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2.1rem',
                fontWeight: 500,
                color: 'var(--color-ink)',
                lineHeight: 1,
                marginBottom: 6
              }}>
                {card.count}
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: 'auto',
                paddingTop: 8,
                borderTop: '1px solid var(--color-rule)'
              }}>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.72rem', color: 'var(--color-muted)' }}>
                  {card.subtitle}
                </span>
                <ArrowRight size={12} color="var(--color-muted)" />
              </div>
            </div>
          )
        })}
      </div>

      {/* Two Column Layout: Actionable Alerts & Recent Operational Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 1fr) minmax(320px, 1.4fr)', gap: 24, alignItems: 'start' }}>
        
        {/* Left Column: Actionable Alerts */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.25rem',
              fontWeight: 500,
              color: 'var(--color-ink)',
              margin: 0
            }}>
              Actionable Alerts
            </h2>
            <span style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.75rem',
              color: 'var(--color-muted)',
              background: 'var(--color-paper-2)',
              padding: '2px 8px',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--color-rule)'
            }}>
              {alerts.length} item{alerts.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {alerts.length === 0 ? (
              <div style={{
                background: 'var(--color-paper)',
                border: '1px solid var(--color-rule)',
                borderRadius: 'var(--radius-card)',
                padding: 24,
                textAlign: 'center',
                fontFamily: 'var(--font-body)',
                color: 'var(--color-muted)',
                fontSize: '0.85rem'
              }}>
                No active operational alerts. Everything is in order.
              </div>
            ) : (
              alerts.map((alert) => {
                const isError = alert.severity === 'error'
                const isWarning = alert.severity === 'warning'
                const isSuccess = alert.severity === 'success'

                const borderColor = isError
                  ? 'oklch(72% 0.15 27 / 0.4)'
                  : isWarning
                  ? 'oklch(78% 0.14 70 / 0.4)'
                  : isSuccess
                  ? 'oklch(76% 0.13 150 / 0.4)'
                  : 'var(--color-rule)'

                const iconColor = isError
                  ? 'var(--color-error)'
                  : isWarning
                  ? 'var(--color-warning)'
                  : isSuccess
                  ? 'var(--color-success)'
                  : 'var(--color-accent)'

                return (
                  <div
                    key={alert.id}
                    onClick={() => navigate(alert.targetRoute)}
                    style={{
                      background: 'var(--color-paper)',
                      border: `1px solid ${borderColor}`,
                      borderRadius: 'var(--radius-card)',
                      padding: '16px 18px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      transition: 'all var(--dur-short) var(--ease-out)',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'translateX(4px)'
                      e.currentTarget.style.borderColor = iconColor
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = 'translateX(0)'
                      e.currentTarget.style.borderColor = borderColor
                    }}
                  >
                    <div style={{
                      width: 36, height: 36, borderRadius: 10,
                      background: 'var(--color-paper-2)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      {isError ? (
                        <Flame size={18} color={iconColor} />
                      ) : isWarning ? (
                        <AlertTriangle size={18} color={iconColor} />
                      ) : (
                        <CheckCircle2 size={18} color={iconColor} />
                      )}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: '0.875rem',
                        fontWeight: 500,
                        color: 'var(--color-ink)',
                        margin: '0 0 2px'
                      }}>
                        {alert.message}
                      </p>
                      <span style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: '0.72rem',
                        color: iconColor,
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em'
                      }}>
                        Take Action →
                      </span>
                    </div>

                    <div style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.2rem',
                      fontWeight: 600,
                      color: iconColor,
                      padding: '4px 10px',
                      background: 'var(--color-paper-2)',
                      borderRadius: 'var(--radius-pill)',
                      border: '1px solid var(--color-rule)',
                      flexShrink: 0
                    }}>
                      {alert.count}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Right Column: Recent Operational Activity */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.25rem',
              fontWeight: 500,
              color: 'var(--color-ink)',
              margin: 0
            }}>
              Recent Operational Activity
            </h2>
            <span style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.75rem',
              color: 'var(--color-muted)',
              background: 'var(--color-paper-2)',
              padding: '2px 8px',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--color-rule)'
            }}>
              Database Log (Last 25)
            </span>
          </div>

          <div style={{
            background: 'var(--color-paper)',
            border: '1px solid var(--color-rule)',
            borderRadius: 'var(--radius-card)',
            overflow: 'hidden'
          }}>
            {recentActivities.length === 0 ? (
              <div style={{ padding: 32, textAlign: 'center', color: 'var(--color-muted)', fontFamily: 'var(--font-body)' }}>
                No recorded operational activities yet.
              </div>
            ) : (
              <div style={{ maxHeight: 520, overflowY: 'auto' }}>
                {recentActivities.map((act, index) => (
                  <div
                    key={act.id}
                    style={{
                      padding: '14px 20px',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 14,
                      borderBottom: index < recentActivities.length - 1 ? '1px solid var(--color-rule)' : 'none',
                      background: index % 2 === 0 ? 'transparent' : 'oklch(96% 0.01 60 / 0.3)',
                      transition: 'background var(--dur-short) var(--ease-out)'
                    }}
                  >
                    <div style={{
                      width: 28, height: 28, borderRadius: 8,
                      background: 'var(--color-paper-2)',
                      border: '1px solid var(--color-rule)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: 2
                    }}>
                      {getActivityIcon(act.type)}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 2 }}>
                        <span style={{
                          fontFamily: 'var(--font-body)',
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          color: 'var(--color-ink)'
                        }}>
                          {act.title}
                        </span>
                        <span style={{
                          fontFamily: 'var(--font-body)',
                          fontSize: '0.72rem',
                          color: 'var(--color-muted)',
                          whiteSpace: 'nowrap'
                        }}>
                          {formatDate(act.createdAt)}
                        </span>
                      </div>

                      <p style={{
                        fontFamily: 'var(--font-body)',
                        fontSize: '0.8rem',
                        color: 'var(--color-ink-2)',
                        margin: 0,
                        lineHeight: 1.4
                      }}>
                        {act.description}
                      </p>

                      {act.reference && (
                        <div style={{ marginTop: 4 }}>
                          <span
                            onClick={() => {
                              if (act.reference.startsWith('ORD-')) {
                                navigate(`/orders?ref=${encodeURIComponent(act.reference)}`)
                              }
                            }}
                            style={{
                              fontFamily: 'monospace',
                              fontSize: '0.7rem',
                              color: 'var(--color-accent)',
                              background: 'oklch(50% 0.16 58 / 0.08)',
                              padding: '1px 6px',
                              borderRadius: 4,
                              cursor: act.reference.startsWith('ORD-') ? 'pointer' : 'default',
                              display: 'inline-block'
                            }}
                          >
                            {act.reference}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
