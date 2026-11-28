import { Loader2 } from 'lucide-react'

export default function LoadingState({ message = 'Loading…' }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '80px 24px',
      gap: 16,
      color: 'var(--color-muted)',
    }}>
      <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem' }}>{message}</span>
    </div>
  )
}
