import { Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import OperationsCenter from './pages/OperationsCenter'
import Analytics from './pages/Analytics'
import CreateOrder from './pages/CreateOrder'
import Orders from './pages/Orders'
import OrderDetails from './pages/OrderDetails'
import Inventory from './pages/Inventory'
import Landing from './pages/Landing'
import Checkout from './pages/Checkout'
import Login from './pages/Login'
import StaffManagement from './pages/StaffManagement'
import ProtectedRoute from './components/ProtectedRoute'
import Toast from './components/Toast'

function AppShell() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--color-paper)' }}>
      <Sidebar />
      <main style={{ flex: 1, minWidth: 0, overflowY: 'auto' }}>
        <Routes>
          <Route path="/dashboard"          element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/operations"         element={<ProtectedRoute><OperationsCenter /></ProtectedRoute>} />
          <Route path="/analytics"          element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
          <Route path="/create-order"       element={<ProtectedRoute><CreateOrder /></ProtectedRoute>} />
          <Route path="/checkout"           element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
          <Route path="/orders"             element={<ProtectedRoute><Orders /></ProtectedRoute>} />
          <Route path="/orders/:id"         element={<ProtectedRoute><OrderDetails /></ProtectedRoute>} />
          <Route path="/inventory"          element={<ProtectedRoute><Inventory /></ProtectedRoute>} />
          <Route path="/staff"              element={<ProtectedRoute><StaffManagement /></ProtectedRoute>} />
          {/* Default within app shell goes to Dashboard */}
          <Route path="*"                  element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
      <Toast />
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      {/* Public Landing Page */}
      <Route path="/" element={<><Landing /><Toast /></>} />
      <Route path="/landing" element={<Navigate to="/" replace />} />

      {/* Staff Login & Registration Page */}
      <Route path="/login" element={<><Login /><Toast /></>} />

      {/* Protected Console and operations routes inside AppShell */}
      <Route path="/*" element={<AppShell />} />
    </Routes>
  )
}
