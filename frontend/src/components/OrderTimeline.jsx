import { Check } from 'lucide-react'

const STEPS = [
  { key: 'PLACED',    label: 'Placed' },
  { key: 'PACKED',    label: 'Packed' },
  { key: 'SHIPPED',   label: 'Shipped' },
]

const ORDER_INDEX = { PLACED: 0, PACKED: 1, SHIPPED: 2, CANCELLED: -1 }

export default function OrderTimeline({ status }) {
  const currentIdx = ORDER_INDEX[status] ?? -1
  const isCancelled = status === 'CANCELLED'

  return (
    <div>
      {isCancelled ? (
        <div style={{
          padding: '14px 20px',
          borderRadius: 12,
          background: 'oklch(72% 0.15 27 / 0.08)',
          border: '1px solid oklch(72% 0.15 27 / 0.2)',
          fontFamily: 'var(--font-body)',
          fontSize: '0.875rem',
          color: 'var(--color-error)',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-error)', flexShrink: 0 }} />
          This order was cancelled. Stock has been restored.
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
          {STEPS.map((step, idx) => {
            const done    = idx <= currentIdx
            const current = idx === currentIdx
            return (
              <div key={step.key} style={{ display: 'flex', alignItems: 'center', flex: idx < STEPS.length - 1 ? 1 : 'none' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: done ? 'var(--color-accent)' : 'var(--color-paper-2)',
                    border: current ? '2px solid var(--color-accent)' : `2px solid ${done ? 'var(--color-accent)' : 'var(--color-rule)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'all var(--dur-short) var(--ease-out)',
                  }}>
                    {done
                      ? <Check size={16} color="var(--color-accent-ink)" strokeWidth={2.5} />
                      : <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-rule)' }} />
                    }
                  </div>
                  <span style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.75rem',
                    fontWeight: done ? 600 : 400,
                    color: done ? 'var(--color-accent)' : 'var(--color-muted)',
                    whiteSpace: 'nowrap',
                  }}>
                    {step.label}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div style={{
                    flex: 1,
                    height: 2,
                    marginBottom: 22,
                    background: idx < currentIdx ? 'var(--color-accent)' : 'var(--color-rule)',
                    transition: 'background var(--dur-short) var(--ease-out)',
                  }} />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
