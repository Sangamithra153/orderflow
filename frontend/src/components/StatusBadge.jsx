const STATUS_CONFIG = {
  PLACED:    { label: 'Placed',    bg: 'oklch(76% 0.13 220 / 0.12)', color: 'oklch(42% 0.14 220)' },
  PACKED:    { label: 'Packed',    bg: 'oklch(78% 0.14 70  / 0.14)', color: 'oklch(45% 0.14 60)'  },
  SHIPPED:   { label: 'Shipped',   bg: 'oklch(76% 0.13 150 / 0.14)', color: 'oklch(38% 0.12 150)' },
  CANCELLED: { label: 'Cancelled', bg: 'oklch(72% 0.15 27  / 0.14)', color: 'oklch(42% 0.15 27)'  },
}

export default function StatusBadge({ status, size = 'md' }) {
  const cfg = STATUS_CONFIG[status] || { label: status, bg: 'var(--color-paper-2)', color: 'var(--color-muted)' }
  const fontSize = size === 'sm' ? '0.7rem' : '0.78rem'
  const padding  = size === 'sm' ? '2px 8px' : '3px 10px'

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      padding,
      borderRadius: 'var(--radius-pill)',
      background: cfg.bg,
      color: cfg.color,
      fontFamily: 'var(--font-body)',
      fontSize,
      fontWeight: 600,
      letterSpacing: '0.02em',
      whiteSpace: 'nowrap',
    }}>
      <span style={{
        width: 6, height: 6,
        borderRadius: '50%',
        background: cfg.color,
        flexShrink: 0,
      }} />
      {cfg.label}
    </span>
  )
}
