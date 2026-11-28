import { PackageOpen } from 'lucide-react'

export default function EmptyState({ title = 'Nothing here yet', message, action }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '80px 24px',
      gap: 16,
      textAlign: 'center',
    }}>
      <div style={{
        width: 72, height: 72,
        borderRadius: 20,
        background: 'var(--color-paper-2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <PackageOpen size={30} color="var(--color-muted)" />
      </div>
      <div>
        <h3 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.3rem',
          fontWeight: 500,
          color: 'var(--color-ink)',
          margin: '0 0 8px',
        }}>{title}</h3>
        {message && (
          <p style={{
            fontFamily: 'var(--font-body)',
            fontSize: '0.875rem',
            color: 'var(--color-muted)',
            margin: 0,
            maxWidth: 320,
          }}>{message}</p>
        )}
      </div>
      {action}
    </div>
  )
}
