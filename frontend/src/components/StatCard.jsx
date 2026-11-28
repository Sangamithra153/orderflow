export default function StatCard({ label, value, icon: Icon, accent, sub }) {
  return (
    <div style={{
      background: accent ? 'var(--color-accent)' : 'var(--color-paper)',
      border: '1px solid var(--color-rule)',
      borderRadius: 'var(--radius-card)',
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      transition: 'box-shadow var(--dur-short) var(--ease-out)',
    }}
    onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}
    onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span style={{
          fontFamily: 'var(--font-body)',
          fontSize: '0.8rem',
          fontWeight: 500,
          color: accent ? 'oklch(96.5% 0.014 80 / 0.75)' : 'var(--color-muted)',
          letterSpacing: '0.03em',
          textTransform: 'uppercase',
        }}>
          {label}
        </span>
        {Icon && (
          <div style={{
            width: 36, height: 36,
            borderRadius: 10,
            background: accent ? 'oklch(96.5% 0.014 80 / 0.15)' : 'var(--color-paper-2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon size={17} color={accent ? 'var(--color-accent-ink)' : 'var(--color-muted)'} />
          </div>
        )}
      </div>
      <div style={{
        fontFamily: 'var(--font-display)',
        fontSize: 'clamp(1.8rem, 3vw, 2.6rem)',
        fontWeight: 500,
        letterSpacing: '-0.03em',
        color: accent ? 'var(--color-accent-ink)' : 'var(--color-ink)',
        lineHeight: 1,
      }}>
        {value ?? '—'}
      </div>
      {sub && (
        <span style={{
          fontFamily: 'var(--font-body)',
          fontSize: '0.78rem',
          color: accent ? 'oklch(96.5% 0.014 80 / 0.65)' : 'var(--color-muted)',
        }}>
          {sub}
        </span>
      )}
    </div>
  )
}
