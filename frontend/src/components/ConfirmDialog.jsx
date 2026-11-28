import { AlertTriangle } from 'lucide-react'

export default function ConfirmDialog({ open, title, message, confirmLabel = 'Confirm', onConfirm, onCancel, danger }) {
  if (!open) return null
  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'oklch(0% 0 0 / 0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 400,
      backdropFilter: 'blur(4px)',
    }}
    onClick={onCancel}
    >
      <div
        style={{
          background: 'var(--color-paper)',
          borderRadius: 'var(--radius-card)',
          padding: '32px',
          maxWidth: 420,
          width: '90%',
          boxShadow: 'var(--shadow-card)',
        }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 20 }}>
          {danger && (
            <div style={{
              width: 40, height: 40, borderRadius: 10,
              background: 'oklch(72% 0.15 27 / 0.12)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <AlertTriangle size={20} color="var(--color-error)" />
            </div>
          )}
          <div>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.1rem',
              fontWeight: 500,
              color: 'var(--color-ink)',
              margin: '0 0 8px',
            }}>{title}</h3>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.875rem',
              color: 'var(--color-ink-2)',
              margin: 0,
              lineHeight: 1.5,
            }}>{message}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="kiln-btn-ghost" onClick={onCancel} style={{ minHeight: 38 }}>
            Cancel
          </button>
          <button
            onClick={onConfirm}
            style={{
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              minHeight: 38, padding: '0 18px',
              borderRadius: 'var(--radius-pill)', border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font-body)', fontSize: '0.875rem', fontWeight: 500,
              background: danger ? 'var(--color-error)' : 'var(--color-accent)',
              color: 'white',
              transition: 'opacity 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.opacity = '0.85'}
            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
