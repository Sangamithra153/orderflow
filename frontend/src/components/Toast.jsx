import { useToast } from '../context/ToastContext'
import { CheckCircle2, XCircle, Info, X } from 'lucide-react'

const ICONS = {
  success: <CheckCircle2 size={18} color="var(--color-success)" />,
  error:   <XCircle     size={18} color="var(--color-error)" />,
  info:    <Info        size={18} color="var(--color-muted)" />,
}

export default function Toast() {
  const { toasts, removeToast } = useToast()

  return (
    <div style={{
      position: 'fixed',
      bottom: 24,
      right: 24,
      zIndex: 500,
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      pointerEvents: 'none',
    }}>
      {toasts.map(t => (
        <div
          key={t.id}
          className="toast-enter"
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            padding: '12px 16px',
            background: 'var(--color-ink)',
            color: 'var(--color-paper)',
            borderRadius: 14,
            boxShadow: 'var(--shadow-card)',
            maxWidth: 360,
            pointerEvents: 'auto',
          }}
        >
          {ICONS[t.type] || ICONS.info}
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', flex: 1, lineHeight: 1.4 }}>
            {t.message}
          </span>
          <button
            onClick={() => removeToast(t.id)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'var(--color-muted)', flexShrink: 0 }}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
