import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import RegistroDirigente from './pages/RegistroDirigente'
import RegistroSimpatizante from './pages/RegistroSimpatizante'
import DashboardDirigente from './pages/DashboardDirigente'
import AdminDashboard from './pages/AdminDashboard'
import CreateFirstAdmin from './pages/CreateFirstAdmin'
import { AuthProvider, useAuth } from './context/AuthContext'
import { hasAdmin } from './services/adminService'
import './App.css'

function App() {
  const [checkingAdmin, setCheckingAdmin] = useState(true)
  const [adminExists, setAdminExists] = useState(false)

  useEffect(() => {
    checkAdmin()
  }, [])

  const checkAdmin = async () => {
    try {
      const exists = await hasAdmin()
      setAdminExists(exists)
    } catch (error) {
      console.error('Error al verificar admin:', error)
      // Si hay error, asumimos que no hay admin y mostramos el formulario
      setAdminExists(false)
    } finally {
      setCheckingAdmin(false)
    }
  }

  if (checkingAdmin) {
    return (
      <div className="App">
        <div className="loading-container" style={{ minHeight: '100vh' }}>
          <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem', marginRight: '1rem' }}></i>
          Inicializando sistema...
        </div>
      </div>
    )
  }

  return (
    <AuthProvider>
      <Router>
        <div className="App">
          {adminExists && <Header />}
          <main className="main-content">
            <Routes>
              {!adminExists ? (
                <>
                  <Route path="/create-admin" element={<CreateFirstAdmin />} />
                  <Route path="*" element={<Navigate to="/create-admin" replace />} />
                </>
              ) : (
                <>
                  <Route path="/" element={<Home />} />
                  <Route path="/registro-dirigente" element={<RegistroDirigente />} />
                  <Route path="/registro-simpatizante" element={<RegistroSimpatizante />} />
                  <Route
                    path="/dashboard-dirigente"
                    element={
                      <ProtectedRoute>
                        <DashboardDirigente />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin-dashboard"
                    element={
                      <ProtectedRoute adminOnly>
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </>
              )}
            </Routes>
          </main>
          {adminExists}
        </div>
      </Router>
    </AuthProvider>
  )
}

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="loading-container">Cargando...</div>
  }

  if (!user) {
    return <Navigate to="/" replace />
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard-dirigente" replace />
  }

  return children
}

export default App
