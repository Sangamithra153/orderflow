import { useEffect, useState, useCallback } from 'react'
import { staffService } from '../services/staffService'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import LoadingState from '../components/LoadingState'
import { formatDate } from '../utils/formatDate'
import { ShieldCheck, UserCheck, UserX, Clock, Building, User, Mail, AlertCircle } from 'lucide-react'

export default function StaffManagement() {
  const { user } = useAuth()
  const { addToast } = useToast()

  const [tab, setTab] = useState('PENDING') // 'PENDING' | 'APPROVED' | 'ALL'
  const [staffList, setStaffList] = useState([])
  const [loading, setLoading] = useState(true)
  const [processingId, setProcessingId] = useState(null)

  const fetchStaff = useCallback(() => {
    setLoading(true)
    const statusParam = tab === 'PENDING' ? 'PENDING_APPROVAL' : tab === 'APPROVED' ? 'APPROVED' : null
    staffService.getAll(statusParam)
      .then(setStaffList)
      .catch(e => addToast(e.message, 'error'))
      .finally(() => setLoading(false))
  }, [tab])

  useEffect(() => {
    fetchStaff()
  }, [fetchStaff])

  const handleApprove = async (staffMember) => {
    setProcessingId(staffMember.id)
    try {
      await staffService.approve(staffMember.id, user?.name || 'Store Manager')
      addToast(`Approved ${staffMember.name}! They can now sign in to OrderFlow.`, 'success')
      fetchStaff()
    } catch (e) {
      addToast(e.message, 'error')
    } finally {
      setProcessingId(null)
    }
  }

  const handleReject = async (staffMember) => {
    setProcessingId(staffMember.id)
    try {
      await staffService.reject(staffMember.id, user?.name || 'Store Manager')
      addToast(`Registration for ${staffMember.name} has been rejected.`, 'info')
      fetchStaff()
    } catch (e) {
      addToast(e.message, 'error')
    } finally {
      setProcessingId(null)
    }
  }

  const pendingCount = staffList.filter(s => s.status === 'PENDING_APPROVAL').length

  return (
    <div className="page-enter" style={{ padding: '40px', maxWidth: 1100 }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <div style={{
            width: 36, height: 36,
            background: 'oklch(50% 0.16 58 / 0.1)',
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <ShieldCheck size={20} color="var(--color-accent)" />
          </div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.8rem, 3vw, 2.6rem)',
            fontWeight: 500,
            letterSpacing: '-0.03em',
            color: 'var(--color-ink)',
            margin: 0,
          }}>
            Staff Approvals & Management
          </h1>
        </div>
        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--color-muted)', margin: 0 }}>
          Review and approve store staff registrations. Only approved staff can log in to the OrderFlow console.
        </p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 28, borderBottom: '1px solid var(--color-rule)', paddingBottom: 16 }}>
        {[
          { key: 'PENDING', label: 'Pending Approvals' },
          { key: 'APPROVED', label: 'Active & Approved Staff' },
          { key: 'ALL', label: 'All Registrations' },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: '8px 18px',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--color-rule)',
              background: tab === t.key ? 'var(--color-ink)' : 'transparent',
              color: tab === t.key ? 'var(--color-paper)' : 'var(--color-ink-2)',
              fontFamily: 'var(--font-body)',
              fontSize: '0.84rem',
              fontWeight: tab === t.key ? 500 : 400,
              cursor: 'pointer',
              transition: 'all var(--dur-short) var(--ease-out)',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <LoadingState message="Loading staff records…" />
      ) : staffList.length === 0 ? (
        <div className="kiln-card" style={{ padding: '60px 40px', textAlign: 'center' }}>
          <UserCheck size={40} color="var(--color-muted)" style={{ marginBottom: 16 }} />
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 500, color: 'var(--color-ink)', margin: '0 0 6px' }}>
            {tab === 'PENDING' ? 'No Pending Staff Approvals' : 'No Staff Records Found'}
          </h2>
          <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.86rem', color: 'var(--color-muted)', margin: 0 }}>
            {tab === 'PENDING'
              ? 'All new staff registration requests have been reviewed.'
              : 'New staff can register via the Sign In page to request access.'}
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {staffList.map(staff => {
            const isPending = staff.status === 'PENDING_APPROVAL'
            const isApproved = staff.status === 'APPROVED'
            const isRejected = staff.status === 'REJECTED'
            const busy = processingId === staff.id

            return (
              <div
                key={staff.id}
                className="kiln-card"
                style={{
                  padding: 24,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 20,
                  flexWrap: 'wrap',
                  borderLeft: isPending ? '4px solid var(--color-warning)' : isApproved ? '4px solid var(--color-success)' : '4px solid var(--color-error)',
                }}
              >
                {/* Left: Info */}
                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  <div style={{
                    width: 44, height: 44,
                    borderRadius: '50%',
                    background: isPending ? 'oklch(78% 0.14 70 / 0.15)' : 'oklch(50% 0.16 58 / 0.15)',
                    color: isPending ? 'var(--color-warning)' : 'var(--color-accent)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-body)', fontSize: '0.9rem', fontWeight: 600,
                    flexShrink: 0,
                  }}>
                    {staff.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 4 }}>
                      <h3 style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.1rem',
                        fontWeight: 500,
                        color: 'var(--color-ink)',
                        margin: 0,
                      }}>
                        {staff.name}
                      </h3>
                      {/* Status badge */}
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        padding: '2px 8px',
                        borderRadius: 'var(--radius-pill)',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        fontFamily: 'var(--font-body)',
                        background: isPending ? 'oklch(78% 0.14 70 / 0.15)' : isApproved ? 'oklch(76% 0.13 150 / 0.15)' : 'oklch(72% 0.15 27 / 0.15)',
                        color: isPending ? 'var(--color-warning)' : isApproved ? 'var(--color-success)' : 'var(--color-error)',
                      }}>
                        {isPending ? 'Pending Approval' : isApproved ? 'Approved & Active' : 'Rejected'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--color-muted)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Mail size={13} /> {staff.email}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <User size={13} /> {staff.role.replace(/_/g, ' ')}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Building size={13} /> {staff.storeLocation}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={13} /> Registered: {formatDate(staff.createdAt)}
                      </span>
                    </div>

                    {staff.approvedBy && (
                      <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.76rem', color: 'var(--color-muted)', margin: '6px 0 0', fontStyle: 'italic' }}>
                        Reviewed by {staff.approvedBy} on {formatDate(staff.approvedAt)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right: Actions */}
                {isPending && (
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      className="kiln-btn-ghost"
                      style={{
                        padding: '0 16px',
                        minHeight: 40,
                        color: 'var(--color-error)',
                        borderColor: 'oklch(72% 0.15 27 / 0.3)',
                        fontSize: '0.84rem',
                      }}
                      onClick={() => handleReject(staff)}
                      disabled={busy}
                    >
                      <UserX size={15} /> Reject
                    </button>
                    <button
                      className="kiln-btn-primary"
                      style={{ padding: '0 20px', minHeight: 40, fontSize: '0.84rem' }}
                      onClick={() => handleApprove(staff)}
                      disabled={busy}
                    >
                      <UserCheck size={15} /> {busy ? 'Approving…' : 'Approve Staff'}
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
