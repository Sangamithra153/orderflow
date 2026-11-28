import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { staffService } from '../services/staffService'
import {
  Box, Lock, Mail, ArrowRight, Eye, EyeOff, ShieldCheck,
  CheckCircle2, UserPlus, LogIn, Building, User, AlertCircle
} from 'lucide-react'

const DEMO_ACCOUNTS = [
  { label: 'Store Operations (Approved)', email: 'staff@orderflow.com', pass: 'password123', location: 'Mumbai Flagship' },
  { label: 'Store Manager (Can Approve)', email: 'manager@orderflow.com', pass: 'manager123', location: 'Bengaluru Hub' },
  { label: 'Rohan Verma (Pending Approval)', email: 'rohan.verma@orderflow.com', pass: 'password123', location: 'Mumbai Flagship' },
]

export default function Login() {
  const { login, loading } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  // Tabs: 'SIGNIN' | 'REGISTER'
  const [activeTab, setActiveTab] = useState('SIGNIN')

  // Sign In state
  const [email, setEmail] = useState('staff@orderflow.com')
  const [password, setPassword] = useState('password123')
  const [showPass, setShowPass] = useState(false)
  const [pendingNotice, setPendingNotice] = useState(null)

  // Registration state
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'STORE_OPERATIONS',
    storeLocation: 'Mumbai Flagship',
  })
  const [registering, setRegistering] = useState(false)
  const [regSuccess, setRegSuccess] = useState(false)

  const from = location.state?.from?.pathname || '/dashboard'

  // Handle Login
  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setPendingNotice(null)
    if (!email.trim() || !password.trim()) {
      addToast('Please enter both email and password', 'error')
      return
    }
    try {
      const user = await login(email.trim(), password.trim())
      addToast(`Welcome back, ${user.name}!`, 'success')
      navigate(from, { replace: true })
    } catch (err) {
      if (err.message && err.message.toLowerCase().includes('pending approval')) {
        setPendingNotice(err.message)
      } else {
        addToast(err.message, 'error')
      }
    }
  }

  // Handle Register
  const handleRegisterSubmit = async (e) => {
    e.preventDefault()
    if (!regForm.name.trim() || !regForm.email.trim() || !regForm.password.trim()) {
      addToast('Please fill all required fields', 'error')
      return
    }
    setRegistering(true)
    try {
      await staffService.register(regForm)
      setRegSuccess(true)
      addToast('Registration submitted for Store Manager approval!', 'success')
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Registration failed'
      addToast(msg, 'error')
    } finally {
      setRegistering(false)
    }
  }

  const handleDemoFill = (acc) => {
    setActiveTab('SIGNIN')
    setEmail(acc.email)
    setPassword(acc.pass)
    setPendingNotice(null)
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--color-paper)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}>
      {/* ── Top Bar ──────────────────────────────────────────────────────── */}
      <header style={{
        padding: '24px 48px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid var(--color-rule)',
      }}>
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 10 }}>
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
          }}>OrderFlow</span>
        </Link>

        <Link
          to="/"
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: '0.85rem',
            color: 'var(--color-muted)',
            textDecoration: 'none',
          }}
        >
          ← Return to Storefront
        </Link>
      </header>

      {/* ── Main Container ──────────────────────────────────────────────── */}
      <main style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 24px',
        flex: 1,
      }}>
        <div className="page-enter kiln-card" style={{
          width: '100%',
          maxWidth: 460,
          padding: '36px 36px',
          boxShadow: 'var(--shadow-card)',
          borderRadius: 'var(--radius-card)',
        }}>
          {/* Badge */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: 'oklch(50% 0.16 58 / 0.1)',
              color: 'var(--color-accent)',
              borderRadius: 'var(--radius-pill)',
              padding: '4px 12px',
              fontFamily: 'var(--font-body)',
              fontSize: '0.75rem',
              fontWeight: 600,
              letterSpacing: '0.03em',
            }}>
              <ShieldCheck size={14} /> Store Operations Portal
            </span>
          </div>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.8rem',
            fontWeight: 500,
            letterSpacing: '-0.03em',
            color: 'var(--color-ink)',
            textAlign: 'center',
            margin: '0 0 8px',
          }}>
            {activeTab === 'SIGNIN' ? 'Staff Sign In' : 'New Staff Registration'}
          </h1>
          <p style={{
            fontFamily: 'var(--font-body)',
            fontSize: '0.86rem',
            color: 'var(--color-muted)',
            textAlign: 'center',
            margin: '0 0 20px',
          }}>
            {activeTab === 'SIGNIN'
              ? 'Access phone orders, stock checks, and fulfilment tracking.'
              : 'Submit your profile for Store Manager verification and approval.'}
          </p>

          {/* Tab Selector */}
          <div style={{
            display: 'flex',
            background: 'var(--color-paper-2)',
            borderRadius: 'var(--radius-pill)',
            padding: 4,
            marginBottom: 24,
            border: '1px solid var(--color-rule)',
          }}>
            <button
              type="button"
              onClick={() => { setActiveTab('SIGNIN'); setPendingNotice(null) }}
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: 'var(--radius-pill)',
                border: 'none',
                background: activeTab === 'SIGNIN' ? 'var(--color-paper)' : 'transparent',
                color: activeTab === 'SIGNIN' ? 'var(--color-ink)' : 'var(--color-muted)',
                fontWeight: activeTab === 'SIGNIN' ? 600 : 400,
                fontSize: '0.82rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                boxShadow: activeTab === 'SIGNIN' ? '0 1px 4px oklch(20% 0.02 40 / 0.1)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              <LogIn size={14} /> Sign In
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('REGISTER'); setPendingNotice(null); setRegSuccess(false) }}
              style={{
                flex: 1,
                padding: '8px 12px',
                borderRadius: 'var(--radius-pill)',
                border: 'none',
                background: activeTab === 'REGISTER' ? 'var(--color-paper)' : 'transparent',
                color: activeTab === 'REGISTER' ? 'var(--color-ink)' : 'var(--color-muted)',
                fontWeight: activeTab === 'REGISTER' ? 600 : 400,
                fontSize: '0.82rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                boxShadow: activeTab === 'REGISTER' ? '0 1px 4px oklch(20% 0.02 40 / 0.1)' : 'none',
                transition: 'all 0.2s ease',
              }}
            >
              <UserPlus size={14} /> New Staff Request
            </button>
          </div>

          {/* Pending Approval Notice Banner */}
          {pendingNotice && (
            <div style={{
              background: 'oklch(78% 0.14 70 / 0.15)',
              border: '1px solid var(--color-warning)',
              borderRadius: 12,
              padding: '14px 16px',
              marginBottom: 20,
              display: 'flex',
              gap: 12,
              alignItems: 'flex-start',
            }}>
              <AlertCircle size={18} color="var(--color-warning)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', fontWeight: 600, color: 'var(--color-ink)', margin: '0 0 4px' }}>
                  Awaiting Manager Approval
                </p>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--color-ink-2)', margin: 0, lineHeight: 1.5 }}>
                  {pendingNotice}
                </p>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.74rem', color: 'var(--color-muted)', margin: '6px 0 0', fontStyle: 'italic' }}>
                  Tip: Log in as Store Manager (manager@orderflow.com / manager123) to review and approve this account.
                </p>
              </div>
            </div>
          )}

          {/* ── TAB 1: SIGN IN FORM ───────────────────────────────────────── */}
          {activeTab === 'SIGNIN' && (
            <form onSubmit={handleLoginSubmit}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-ink-2)', marginBottom: 6 }}>
                  Staff Email
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted)', pointerEvents: 'none' }} />
                  <input
                    type="email"
                    className="kiln-input"
                    style={{ paddingLeft: 42, borderRadius: 10 }}
                    placeholder="staff@orderflow.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-ink-2)' }}>
                    Password
                  </label>
                </div>
                <div style={{ position: 'relative' }}>
                  <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted)', pointerEvents: 'none' }} />
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="kiln-input"
                    style={{ paddingLeft: 42, paddingRight: 42, borderRadius: 10 }}
                    placeholder="••••••••••••"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--color-muted)', cursor: 'pointer', padding: 4 }}
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="kiln-btn-primary"
                style={{ width: '100%', minHeight: 46, fontSize: '0.92rem' }}
                disabled={loading}
              >
                {loading ? 'Verifying Credentials…' : 'Sign In to Console'}
                {!loading && <ArrowRight size={16} style={{ marginLeft: 6 }} />}
              </button>
            </form>
          )}

          {/* ── TAB 2: REGISTRATION FORM ─────────────────────────────────── */}
          {activeTab === 'REGISTER' && (
            <div>
              {regSuccess ? (
                <div style={{ textAlign: 'center', padding: '24px 12px' }}>
                  <div style={{
                    width: 54, height: 54,
                    borderRadius: '50%',
                    background: 'oklch(76% 0.13 150 / 0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 16px',
                  }}>
                    <CheckCircle2 size={30} color="var(--color-success)" />
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 500, color: 'var(--color-ink)', margin: '0 0 8px' }}>
                    Request Submitted!
                  </h3>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--color-muted)', margin: '0 0 20px', lineHeight: 1.6 }}>
                    Your registration has been queued for Store Manager verification. You will be able to log in as soon as your manager approves the request.
                  </p>
                  <button
                    type="button"
                    className="kiln-btn-primary"
                    style={{ fontSize: '0.85rem' }}
                    onClick={() => setActiveTab('SIGNIN')}
                  >
                    Return to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRegisterSubmit}>
                  {/* Full Name */}
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-ink-2)', marginBottom: 6 }}>
                      Full Name *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <User size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted)', pointerEvents: 'none' }} />
                      <input
                        className="kiln-input"
                        style={{ paddingLeft: 42, borderRadius: 10 }}
                        placeholder="e.g. Maya Iyer"
                        value={regForm.name}
                        onChange={e => setRegForm({ ...regForm, name: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  {/* Staff Email */}
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-ink-2)', marginBottom: 6 }}>
                      Work Email *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted)', pointerEvents: 'none' }} />
                      <input
                        type="email"
                        className="kiln-input"
                        style={{ paddingLeft: 42, borderRadius: 10 }}
                        placeholder="maya.iyer@orderflow.com"
                        value={regForm.email}
                        onChange={e => setRegForm({ ...regForm, email: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-ink-2)', marginBottom: 6 }}>
                      Password (min 6 characters) *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted)', pointerEvents: 'none' }} />
                      <input
                        type="password"
                        className="kiln-input"
                        style={{ paddingLeft: 42, borderRadius: 10 }}
                        placeholder="••••••••••••"
                        value={regForm.password}
                        onChange={e => setRegForm({ ...regForm, password: e.target.value })}
                        minLength={6}
                        required
                      />
                    </div>
                  </div>

                  {/* Role requested */}
                  <div style={{ marginBottom: 14 }}>
                    <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-ink-2)', marginBottom: 6 }}>
                      Role Requested *
                    </label>
                    <select
                      className="kiln-input"
                      style={{ borderRadius: 10, cursor: 'pointer' }}
                      value={regForm.role}
                      onChange={e => setRegForm({ ...regForm, role: e.target.value })}
                    >
                      <option value="STORE_OPERATIONS">Store Operations (Order creation & tracking)</option>
                      <option value="STORE_ASSOCIATE">Store Associate (Catalogue & inventory checks)</option>
                      <option value="FULFILMENT_LEAD">Fulfilment Lead (Packing & dispatch)</option>
                    </select>
                  </div>

                  {/* Store Location */}
                  <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 500, color: 'var(--color-ink-2)', marginBottom: 6 }}>
                      Store Workstation / Location *
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Building size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted)', pointerEvents: 'none' }} />
                      <input
                        className="kiln-input"
                        style={{ paddingLeft: 42, borderRadius: 10 }}
                        placeholder="e.g. Mumbai Flagship"
                        value={regForm.storeLocation}
                        onChange={e => setRegForm({ ...regForm, storeLocation: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="kiln-btn-primary"
                    style={{ width: '100%', minHeight: 46, fontSize: '0.9rem' }}
                    disabled={registering}
                  >
                    {registering ? 'Submitting…' : 'Submit for Manager Approval'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* ── Demo Accounts ─────────────────────────────────────────────── */}
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--color-rule)' }}>
            <p style={{
              fontFamily: 'var(--font-body)',
              fontSize: '0.74rem',
              color: 'var(--color-muted)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              fontWeight: 600,
              margin: '0 0 10px',
              textAlign: 'center',
            }}>
              Quick Demo Staff Accounts
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {DEMO_ACCOUNTS.map(acc => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleDemoFill(acc)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: 8,
                    border: '1px solid var(--color-rule)',
                    background: email === acc.email ? 'oklch(50% 0.16 58 / 0.08)' : 'var(--color-paper-2)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-ink)' }}>
                      {acc.label}
                    </span>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.72rem', color: 'var(--color-muted)', display: 'block' }}>
                      {acc.email} · {acc.location}
                    </span>
                  </div>
                  {email === acc.email && <CheckCircle2 size={14} color="var(--color-accent)" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer style={{
        padding: '20px 48px',
        textAlign: 'center',
        fontFamily: 'var(--font-body)',
        fontSize: '0.76rem',
        color: 'var(--color-muted)',
        borderTop: '1px solid var(--color-rule)',
      }}>
        OrderFlow Commerce Console · Role-based Staff Approval Workflow
      </footer>
    </div>
  )
}
