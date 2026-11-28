import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Box, ArrowRight, Package, BarChart3, Truck, Layers, User, LogIn } from 'lucide-react'

const FEATURES = [
  {
    icon: Package,
    title: 'Easy Order Creation',
    desc: 'Browse your product catalogue, build carts in seconds, and place orders with full customer info and stock validation — all in one seamless flow.',
  },
  {
    icon: Layers,
    title: 'Smart Inventory Management',
    desc: 'Track stock levels in real time. Low-stock and out-of-stock alerts keep your shelves balanced and prevent overselling.',
  },
  {
    icon: BarChart3,
    title: 'Order Tracking',
    desc: 'Search and filter every order instantly. Know exactly what\'s been placed, packed, shipped, or cancelled at a glance.',
  },
  {
    icon: Truck,
    title: 'Seamless Fulfilment',
    desc: 'Move orders through Placed → Packed → Shipped with one click. Complete customer and delivery details are preserved.',
  },
]

const PRODUCTS = [
  {
    img: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=600&q=80',
    label: 'Ceramic Coffee Mug',
  },
  {
    img: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80',
    label: 'Classic Water Bottle',
  },
  {
    img: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80',
    label: 'Cotton Tote Bag',
  },
  {
    img: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=600&q=80',
    label: 'Premium Notebook',
  },
]

export default function Landing() {
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-paper)', display: 'flex', flexDirection: 'column' }}>

      {/* ── NAV ─────────────────────────────────────────────────────────────── */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '20px 48px', borderBottom: '1px solid var(--color-rule)',
        background: 'var(--color-paper)', position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, background: 'var(--color-accent)',
            borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Box size={18} color="var(--color-accent-ink)" strokeWidth={2} />
          </div>
          <span style={{
            fontFamily: 'var(--font-display)', fontSize: '1.4rem',
            fontWeight: 500, letterSpacing: '-0.03em', color: 'var(--color-ink)',
          }}>OrderFlow</span>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {isAuthenticated ? (
            <button
              className="kiln-btn-primary"
              style={{ fontSize: '0.85rem' }}
              onClick={() => navigate('/dashboard')}
            >
              <User size={14} style={{ marginRight: 4 }} /> {user?.name} · Console
            </button>
          ) : (
            <>
              <button
                className="kiln-btn-ghost"
                style={{ fontSize: '0.85rem' }}
                onClick={() => navigate('/login')}
              >
                <LogIn size={14} style={{ marginRight: 4 }} /> Sign In
              </button>
              <button
                className="kiln-btn-primary"
                style={{ fontSize: '0.85rem' }}
                onClick={() => navigate('/login')}
              >
                Get Started
              </button>
            </>
          )}
        </div>
      </nav>

      {/* ── HERO ────────────────────────────────────────────────────────────── */}
      <section style={{
        maxWidth: 1200, margin: '0 auto', width: '100%',
        padding: 'clamp(60px, 10vw, 120px) 48px',
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center',
      }}>
        {/* Left copy */}
        <div className="page-enter">
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'oklch(50% 0.16 58 / 0.1)', borderRadius: 'var(--radius-pill)',
            padding: '6px 14px', marginBottom: 24,
          }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--color-accent)' }} />
            <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', fontWeight: 500, color: 'var(--color-accent)', letterSpacing: '0.03em' }}>
              Commerce Operations Platform
            </span>
          </div>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.4rem, 5vw, 3.8rem)',
            fontWeight: 500,
            letterSpacing: '-0.03em',
            lineHeight: 1.1,
            color: 'var(--color-ink)',
            margin: '0 0 24px',
          }}>
            Thoughtful Commerce.{' '}
            <span style={{ color: 'var(--color-accent)' }}>Seamless Fulfilment.</span>
          </h1>

          <p style={{
            fontFamily: 'var(--font-body)',
            fontSize: '1.05rem',
            color: 'var(--color-muted)',
            lineHeight: 1.7,
            margin: '0 0 40px',
            maxWidth: 480,
          }}>
            OrderFlow is a boutique commerce operations platform built for modern retail staff.
            Create customer orders, check real-time stock, track fulfilment milestones, and manage
            inventory seamlessly from a single, elegant console.
          </p>

          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
            <button
              className="kiln-btn-primary"
              style={{ fontSize: '0.95rem', padding: '0 28px', minHeight: 50 }}
              onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
            >
              {isAuthenticated ? 'Open Dashboard' : 'Sign In to Console'} <ArrowRight size={16} style={{ marginLeft: 4 }} />
            </button>
            <button
              className="kiln-btn-ghost"
              style={{ fontSize: '0.95rem', padding: '0 28px', minHeight: 50 }}
              onClick={() => navigate('/create-order')}
            >
              Explore Catalogue
            </button>
          </div>

          {/* Quick stats */}
          <div style={{ display: 'flex', gap: 32, marginTop: 48 }}>
            {[
              { n: '6+', l: 'Boutique Products' },
              { n: '100%', l: 'Stock Accuracy' },
              { n: '4-Step', l: 'Checkout Flow' },
            ].map(({ n, l }) => (
              <div key={l}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 500, color: 'var(--color-ink)', letterSpacing: '-0.02em' }}>{n}</div>
                <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--color-muted)', marginTop: 2 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Product image grid */}
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14,
          borderRadius: 'var(--radius-card)', overflow: 'hidden',
        }}>
          {PRODUCTS.map((p, i) => (
            <div key={i} style={{
              borderRadius: 16, overflow: 'hidden',
              aspectRatio: '4/3',
              transform: i % 2 === 1 ? 'translateY(20px)' : 'translateY(-20px)',
              boxShadow: 'var(--shadow-card)',
            }}>
              <img
                src={p.img}
                alt={p.label}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ────────────────────────────────────────────────────────── */}
      <section style={{
        background: 'var(--color-paper-2)',
        borderTop: '1px solid var(--color-rule)',
        borderBottom: '1px solid var(--color-rule)',
        padding: 'clamp(60px, 8vw, 100px) 48px',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <h2 style={{
              fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)',
              fontWeight: 500, letterSpacing: '-0.03em', color: 'var(--color-ink)', margin: '0 0 16px',
            }}>
              Everything your store operations team needs
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--color-muted)', maxWidth: 520, margin: '0 auto' }}>
              Crafted in the Hallmark Kiln aesthetic — calm, tactile, fast, and engineered for high-accuracy commerce.
            </p>
          </div>

          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24,
          }}>
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="kiln-card" style={{ padding: 32 }}>
                <div style={{
                  width: 48, height: 48, background: 'oklch(50% 0.16 58 / 0.1)',
                  borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: 20,
                }}>
                  <Icon size={22} color="var(--color-accent)" strokeWidth={1.8} />
                </div>
                <h3 style={{
                  fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 500,
                  color: 'var(--color-ink)', margin: '0 0 10px', letterSpacing: '-0.02em',
                }}>
                  {title}
                </h3>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.875rem', color: 'var(--color-muted)', lineHeight: 1.65, margin: 0 }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ──────────────────────────────────────────────────────── */}
      <section style={{ padding: 'clamp(60px, 8vw, 100px) 48px' }}>
        <div style={{
          maxWidth: 1200, margin: '0 auto',
          background: 'var(--color-ink)', borderRadius: 'var(--radius-card)',
          padding: 'clamp(40px, 6vw, 72px)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 40, flexWrap: 'wrap',
        }}>
          <div>
            <h2 style={{
              fontFamily: 'var(--font-display)', fontSize: 'clamp(1.6rem, 3vw, 2.4rem)',
              fontWeight: 500, letterSpacing: '-0.03em',
              color: 'var(--color-accent-ink)', margin: '0 0 12px',
            }}>
              Ready to streamline your commerce?
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'oklch(96.5% 0.014 80 / 0.65)', margin: 0 }}>
              Start managing orders and inventory from one thoughtful console.
            </p>
          </div>
          <button
            className="kiln-btn-primary"
            style={{ fontSize: '0.95rem', padding: '0 32px', minHeight: 52, flexShrink: 0 }}
            onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
          >
            {isAuthenticated ? 'Open Dashboard' : 'Staff Sign In'} <ArrowRight size={16} style={{ marginLeft: 4 }} />
          </button>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────────────────────── */}
      <footer style={{
        borderTop: '1px solid var(--color-rule)',
        padding: '24px 48px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 12,
        marginTop: 'auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            width: 26, height: 26, background: 'var(--color-accent)', borderRadius: 7,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Box size={13} color="var(--color-accent-ink)" strokeWidth={2} />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 500, color: 'var(--color-ink)', letterSpacing: '-0.02em' }}>OrderFlow</span>
        </div>
        <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--color-muted)' }}>
          © 2026 OrderFlow · Thoughtful Commerce. Seamless Fulfilment.
        </span>
      </footer>
    </div>
  )
}
