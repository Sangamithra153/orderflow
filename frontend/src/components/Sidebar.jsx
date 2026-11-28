import { useEffect, useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { LayoutDashboard, ShoppingCart, ClipboardList, Archive, Box, Home, LogOut, ShieldCheck, Activity, BarChart3 } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { staffService } from '../services/staffService'

export default function Sidebar() {
  const { itemCount } = useCart()
  const { user, logout } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()

  const [pendingApprovals, setPendingApprovals] = useState(0)

  // Check if current staff is a Store Manager
  const isManager = user?.role === 'STORE_MANAGER' || user?.role?.toLowerCase().includes('manager')

  useEffect(() => {
    if (isManager) {
      staffService.getPendingCount()
        .then(res => setPendingApprovals(res.pendingCount || 0))
        .catch(() => {})
    }
  }, [isManager])

  const handleLogout = () => {
    logout()
    addToast('Signed out successfully', 'info')
    navigate('/login')
  }

  // Get initials for avatar
  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'OP'

  const navItems = [
    { to: '/dashboard',   label: 'Dashboard',         icon: LayoutDashboard },
    { to: '/operations',  label: 'Operations Center', icon: Activity },
    { to: '/analytics',   label: 'Analytics',         icon: BarChart3 },
    { to: '/create-order',label: 'Create Order',      icon: ShoppingCart },
    { to: '/orders',      label: 'Orders',            icon: ClipboardList },
    { to: '/inventory',   label: 'Inventory',         icon: Archive },
  ]

  // Add Staff Approvals if user is manager
  if (isManager) {
    navItems.push({
      to: '/staff',
      label: 'Staff Approvals',
      icon: ShieldCheck,
      badge: pendingApprovals > 0 ? pendingApprovals : null
    })
  }

  return (
    <aside style={{
      width: 240,
      flexShrink: 0,
      background: 'var(--color-paper-2)',
      borderRight: '1px solid var(--color-rule)',
      display: 'flex',
      flexDirection: 'column',
      position: 'sticky',
      top: 0,
      height: '100vh',
      overflowY: 'auto',
    }}>
      {/* Wordmark */}
      <div style={{ padding: '32px 24px 24px' }}>
        <Link to="/" style={{ textDecoration: 'none', display: 'block' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <div style={{
              width: 36, height: 36,
              background: 'var(--color-accent)',
              borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Box size={18} color="var(--color-accent-ink)" strokeWidth={2} />
            </div>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.4rem',
              fontWeight: 500,
              letterSpacing: '-0.03em',
              color: 'var(--color-ink)',
            }}>
              OrderFlow
            </span>
          </div>
          <p style={{
            fontFamily: 'var(--font-body)',
            fontSize: '0.72rem',
            color: 'var(--color-muted)',
            margin: 0,
            paddingLeft: 46,
            letterSpacing: '0.01em',
          }}>
            Thoughtful Commerce
          </p>
        </Link>
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: 'var(--color-rule)', margin: '0 16px' }} />

      {/* Navigation */}
      <nav style={{ padding: '16px 12px', flex: 1 }}>
        {navItems.map(({ to, label, icon: Icon, badge }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 12px',
              borderRadius: 12,
              marginBottom: 2,
              textDecoration: 'none',
              fontFamily: 'var(--font-body)',
              fontSize: '0.875rem',
              fontWeight: isActive ? 500 : 400,
              color: isActive ? 'var(--color-accent)' : 'var(--color-ink-2)',
              background: isActive ? 'oklch(50% 0.16 58 / 0.1)' : 'transparent',
              transition: 'background var(--dur-short) var(--ease-out), color var(--dur-short) var(--ease-out)',
              position: 'relative',
            })}
          >
            {({ isActive }) => (
              <>
                <Icon size={17} strokeWidth={isActive ? 2.2 : 1.8} />
                {label}
                {label === 'Create Order' && itemCount > 0 && (
                  <span style={{
                    marginLeft: 'auto',
                    background: 'var(--color-accent)',
                    color: 'var(--color-accent-ink)',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    padding: '1px 7px',
                    minWidth: 20,
                    textAlign: 'center',
                  }}>
                    {itemCount}
                  </span>
                )}
                {badge && (
                  <span style={{
                    marginLeft: 'auto',
                    background: 'var(--color-warning)',
                    color: '#fff',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    padding: '1px 7px',
                    minWidth: 20,
                    textAlign: 'center',
                  }}>
                    {badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}

        <div style={{ height: 1, background: 'var(--color-rule)', margin: '16px 4px' }} />

        {/* Link back to storefront */}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 12px',
            borderRadius: 12,
            textDecoration: 'none',
            fontFamily: 'var(--font-body)',
            fontSize: '0.85rem',
            color: 'var(--color-muted)',
            transition: 'color var(--dur-short) var(--ease-out)',
          }}
        >
          <Home size={16} strokeWidth={1.8} />
          <span>Landing Page</span>
        </Link>
      </nav>

      {/* ── Logged-in Staff Profile Card ──────────────────────────────────── */}
      <div style={{
        padding: '16px',
        borderTop: '1px solid var(--color-rule)',
        background: 'var(--color-paper)',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 10,
        }}>
          <div style={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            background: isManager ? 'oklch(76% 0.13 150 / 0.15)' : 'oklch(50% 0.16 58 / 0.15)',
            color: isManager ? 'var(--color-success)' : 'var(--color-accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: 'var(--font-body)',
            fontSize: '0.78rem',
            fontWeight: 600,
            flexShrink: 0,
          }}>
            {initials}
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.82rem',
              fontWeight: 600,
              color: 'var(--color-ink)',
              margin: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {user?.name || 'Store Staff'}
            </p>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.72rem',
              color: 'var(--color-muted)',
              margin: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {user?.role ? user.role.replace(/_/g, ' ') : 'Operations'}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            padding: '6px 12px',
            borderRadius: 8,
            border: '1px solid var(--color-rule)',
            background: 'var(--color-paper-2)',
            color: 'var(--color-ink-2)',
            fontFamily: 'var(--font-body)',
            fontSize: '0.76rem',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'background var(--dur-short) var(--ease-out)',
          }}
        >
          <LogOut size={13} /> Sign Out
        </button>
      </div>
    </aside>
  )
}
