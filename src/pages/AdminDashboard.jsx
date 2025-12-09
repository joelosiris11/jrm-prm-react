import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  getAllDirigentes,
  getAdminStats,
  toggleDirigenteStatus,
  deleteDirigente,
  assignSimpatizanteToDirigente,
  approveDirigente,
  resetPassword,
  updateDirigente,
  convertSimpatizanteToDirigente
} from '../services/adminService'
import { getAllSimpatizantes, updateSimpatizante, deleteSimpatizante, createSimpatizante } from '../services/simpatizanteService'
import SimpatizantesTrend from '../components/charts/SimpatizantesTrend'
import ProvinciaDistribution from '../components/charts/ProvinciaDistribution'
import ConversionFunnel from '../components/charts/ConversionFunnel'
import ExportCSVButton from '../components/export/ExportCSVButton'
import ExportPDFButton from '../components/export/ExportPDFButton'
import './AdminDashboard.css'
import './Dashboard.css' // Importar estilos compartidos modernos

function AdminDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('stats')
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)
  const [stats, setStats] = useState(null)
  const [dirigentes, setDirigentes] = useState([])
  const [simpatizantes, setSimpatizantes] = useState([])
  const [filteredDirigentes, setFilteredDirigentes] = useState([])
  const [filteredSimpatizantes, setFilteredSimpatizantes] = useState([])
  const [searchTerm, setSearchTerm] = useState('')

  // Paginación
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10)

  // Ordenamiento
  const [sortField, setSortField] = useState('')
  const [sortOrder, setSortOrder] = useState('asc')

  // Filtros avanzados
  const [filterState, setFilterState] = useState('all')
  const [filterProvincia, setFilterProvincia] = useState('all')

  // Toast notifications
  const [toast, setToast] = useState({ show: false, message: '', type: '' })

  // Tendencias reales
  const [trends, setTrends] = useState({ dirigentes: 0, simpatizantes: 0, pendientes: 0, confirmados: 0 })

  // Modales
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false)
  const [showConvertModal, setShowConvertModal] = useState(false)
  const [showEditSimpatizanteModal, setShowEditSimpatizanteModal] = useState(false)
  const [showCreateSimpatizanteModal, setShowCreateSimpatizanteModal] = useState(false)

  // Selección
  const [selectedSimpatizante, setSelectedSimpatizante] = useState(null)
  const [selectedUser, setSelectedUser] = useState(null)
  const [editFormData, setEditFormData] = useState({})
  const [newPassword, setNewPassword] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  // Calcular tendencias reales basadas en datos históricos
  useEffect(() => {
    if (stats) {
      calculateTrends()
    }
  }, [stats, dirigentes, simpatizantes])

  useEffect(() => {
    // Filtrado dinámico
    if (activeTab === 'dirigentes') {
      if (!searchTerm) setFilteredDirigentes(dirigentes)
      else {
        const lower = searchTerm.toLowerCase()
        setFilteredDirigentes(dirigentes.filter(d =>
          d.nombre.toLowerCase().includes(lower) ||
          d.email.toLowerCase().includes(lower) ||
          (d.provincia && d.provincia.toLowerCase().includes(lower))
        ))
      }
    } else if (activeTab === 'simpatizantes') {
      if (!searchTerm) setFilteredSimpatizantes(simpatizantes)
      else {
        const lower = searchTerm.toLowerCase()
        setFilteredSimpatizantes(simpatizantes.filter(s =>
          s.nombre.toLowerCase().includes(lower) ||
          s.cedula.includes(searchTerm) ||
          (s.provincia && s.provincia.toLowerCase().includes(lower))
        ))
      }
    }
    // Reset pagination when filters change
    setCurrentPage(1)
  }, [searchTerm, activeTab, dirigentes, simpatizantes, filterState, filterProvincia])

  const loadData = async () => {
    setLoading(true)
    try {
      const [statsResult, dirigentesResult, simpatizantesResult] = await Promise.all([
        getAdminStats(),
        getAllDirigentes(),
        getAllSimpatizantes()
      ])

      if (statsResult.success) setStats(statsResult.data)
      if (dirigentesResult.success) {
        setDirigentes(dirigentesResult.data)
        setFilteredDirigentes(dirigentesResult.data)
      }
      if (simpatizantesResult.success) {
        setSimpatizantes(simpatizantesResult.data)
        setFilteredSimpatizantes(simpatizantesResult.data)
      }
    } catch (error) {
      console.error('Error al cargar datos:', error)
    } finally {
      setLoading(false)
    }
  }

  // Calcular tendencias reales comparando últimos 30 días vs 30 días anteriores
  const calculateTrends = () => {
    const now = new Date()
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    const last60Days = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000)

    // Dirigentes
    const dirigentesRecientes = dirigentes.filter(d => {
      const createdAt = d.createdAt?.toDate ? d.createdAt.toDate() : new Date(d.createdAt)
      return createdAt >= last30Days
    }).length
    const dirigentesPrevios = dirigentes.filter(d => {
      const createdAt = d.createdAt?.toDate ? d.createdAt.toDate() : new Date(d.createdAt)
      return createdAt >= last60Days && createdAt < last30Days
    }).length
    const trendDirigentes = dirigentesPrevios > 0 
      ? ((dirigentesRecientes - dirigentesPrevios) / dirigentesPrevios * 100).toFixed(1)
      : dirigentesRecientes > 0 ? 100 : 0

    // Simpatizantes
    const simpatizantesRecientes = simpatizantes.filter(s => {
      const createdAt = s.createdAt?.toDate ? s.createdAt.toDate() : new Date(s.createdAt)
      return createdAt >= last30Days
    }).length
    const simpatizantesPrevios = simpatizantes.filter(s => {
      const createdAt = s.createdAt?.toDate ? s.createdAt.toDate() : new Date(s.createdAt)
      return createdAt >= last60Days && createdAt < last30Days
    }).length
    const trendSimpatizantes = simpatizantesPrevios > 0
      ? ((simpatizantesRecientes - simpatizantesPrevios) / simpatizantesPrevios * 100).toFixed(1)
      : simpatizantesRecientes > 0 ? 100 : 0

    // Pendientes
    const pendientesActuales = simpatizantes.filter(s => s.estado === 'pendiente').length
    const totalSimpatizantes = simpatizantes.length || 1
    const trendPendientes = stats?.simpatizantesPendientes 
      ? ((pendientesActuales - stats.simpatizantesPendientes) / stats.simpatizantesPendientes * 100).toFixed(1)
      : 0

    // Confirmados
    const confirmadosActuales = simpatizantes.filter(s => s.estado === 'confirmado').length
    const trendConfirmados = stats?.simpatizantesConfirmados
      ? ((confirmadosActuales - stats.simpatizantesConfirmados) / stats.simpatizantesConfirmados * 100).toFixed(1)
      : confirmadosActuales > 0 ? 100 : 0

    setTrends({
      dirigentes: parseFloat(trendDirigentes),
      simpatizantes: parseFloat(trendSimpatizantes),
      pendientes: parseFloat(trendPendientes),
      confirmados: parseFloat(trendConfirmados)
    })
  }

  // Toast notification helper
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type })
    setTimeout(() => setToast({ show: false, message: '', type: '' }), 3000)
  }

  // Handle logout
  const handleLogout = () => {
    if (window.confirm('¿Cerrar sesión?')) {
      logout()
      navigate('/')
    }
  }

  // Ordenamiento
  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortOrder('asc')
    }
  }

  // Aplicar ordenamiento y filtros
  const getSortedAndFilteredData = () => {
    let data = activeTab === 'dirigentes' ? [...filteredDirigentes] : [...filteredSimpatizantes]

    // Filtros avanzados
    if (activeTab === 'simpatizantes') {
      if (filterState !== 'all') {
        data = data.filter(s => s.estado === filterState)
      }
      if (filterProvincia !== 'all') {
        data = data.filter(s => s.provincia === filterProvincia)
      }
    }

    // Ordenamiento
    if (sortField) {
      data.sort((a, b) => {
        let aVal = a[sortField]
        let bVal = b[sortField]
        
        if (typeof aVal === 'string') {
          aVal = aVal.toLowerCase()
          bVal = bVal ? bVal.toLowerCase() : ''
        }
        
        if (sortOrder === 'asc') {
          return aVal > bVal ? 1 : -1
        } else {
          return aVal < bVal ? 1 : -1
        }
      })
    }

    return data
  }

  // Paginación
  const getPaginatedData = () => {
    const data = getSortedAndFilteredData()
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    return data.slice(startIndex, endIndex)
  }

  const totalPages = Math.ceil(getSortedAndFilteredData().length / itemsPerPage)

  // Obtener provincias únicas para filtro
  const provinciasUnicas = useMemo(() => {
    const provincias = new Set(simpatizantes.map(s => s.provincia).filter(Boolean))
    return Array.from(provincias).sort()
  }, [simpatizantes])

  // ... (Manejadores de eventos: handleToggleDirigente, handleDelete, etc. - Mantenemos la lógica pero mejoramos la UI)

  const handleToggleDirigente = async (id, currentStatus) => {
    setActionLoading(id)
    try {
      const result = await toggleDirigenteStatus(id, !currentStatus)
      if (result.success) {
        setDirigentes(prev => prev.map(d => d.id === id ? { ...d, activo: !currentStatus } : d))
      } else alert(`Error: ${result.error}`)
    } catch (error) { console.error(error) } finally { setActionLoading(null) }
  }

  const handleDeleteDirigente = async (id) => {
    if (!window.confirm('¿Eliminar dirigente? Acción irreversible.')) return
    setActionLoading(id)
    try {
      const result = await deleteDirigente(id)
      if (result.success) {
        setDirigentes(prev => prev.filter(d => d.id !== id))
        setStats(prev => ({ ...prev, totalDirigentes: (prev?.totalDirigentes || 1) - 1 }))
        showToast('Dirigente eliminado exitosamente', 'success')
      } else showToast(`Error: ${result.error}`, 'error')
    } catch (error) { 
      console.error(error)
      showToast('Error al eliminar dirigente', 'error')
    } finally { setActionLoading(null) }
  }

  const handleApproveDirigente = async (id) => {
    if (!window.confirm('¿Aprobar este dirigente?')) return
    setActionLoading(id)
    try {
      const result = await approveDirigente(id)
      if (result.success) {
        setDirigentes(prev => prev.map(d => d.id === id ? { ...d, aprobado: true, activo: true } : d))
        showToast('Dirigente aprobado exitosamente', 'success')
      } else showToast(`Error: ${result.error}`, 'error')
    } catch (error) { 
      console.error(error)
      showToast('Error al aprobar dirigente', 'error')
    } finally { setActionLoading(null) }
  }

  const handleResetPassword = async () => {
    if (!selectedUser || !newPassword || newPassword.length < 6) {
      showToast('La contraseña debe tener al menos 6 caracteres', 'error')
      return
    }
    setActionLoading('reset-password')
    try {
      const result = await resetPassword(selectedUser.id, newPassword, selectedUser.role || 'dirigente')
      if (result.success) {
        showToast('Contraseña restablecida exitosamente', 'success')
        setShowResetPasswordModal(false)
        setNewPassword('')
      } else showToast(`Error: ${result.error}`, 'error')
    } catch (error) { console.error(error) } finally { setActionLoading(null) }
  }

  const handleEditUser = async () => {
    if (!selectedUser) return
    setActionLoading('edit-user')
    try {
      const result = await updateDirigente(selectedUser.id, editFormData)
      if (result.success) {
        setDirigentes(prev => prev.map(d => d.id === selectedUser.id ? { ...d, ...editFormData } : d))
        setShowEditModal(false)
        showToast('Usuario actualizado exitosamente', 'success')
      } else showToast(`Error: ${result.error}`, 'error')
    } catch (error) { 
      console.error(error)
      showToast('Error al actualizar usuario', 'error')
    } finally { setActionLoading(null) }
  }

  const handleConvertSimpatizante = async (usuario, email, password, cargo, zona_comite) => {
    if (!selectedSimpatizante) return
    setActionLoading('convert-user')
    try {
      const result = await convertSimpatizanteToDirigente(selectedSimpatizante.id, {
        usuario, email: email || '', password, cargo: cargo || '', zona_comite: zona_comite || ''
      })
      if (result.success) {
        showToast('Simpatizante convertido a dirigente. Debe ser aprobado.', 'success')
        setShowConvertModal(false)
        await loadData()
      } else showToast(`Error: ${result.error}`, 'error')
    } catch (error) { 
      console.error(error)
      showToast('Error al convertir simpatizante', 'error')
    } finally { setActionLoading(null) }
  }

  const handleAssignSimpatizante = async (dirigenteId) => {
    if (!selectedSimpatizante) return
    setActionLoading('assign-user')
    try {
      const result = await assignSimpatizanteToDirigente(selectedSimpatizante.id, dirigenteId)
      if (result.success) {
        setSimpatizantes(prev => prev.map(s => s.id === selectedSimpatizante.id ? { ...s, dirigenteId } : s))
        setShowAssignModal(false)
      } else alert(`Error: ${result.error}`)
    } catch (error) { console.error(error) } finally { setActionLoading(null) }
  }

  // Helpers para modales
  const openEditModal = (user) => {
    setSelectedUser(user)
    setEditFormData({
      nombre: user.nombre || '', email: user.email || '', telefono: user.telefono || '',
      cargo: user.cargo || '', zona_comite: user.zona_comite || '',
      provincia: user.provincia || '', municipio: user.municipio || '',
      colegio_electoral: user.colegio_electoral || ''
    })
    setShowEditModal(true)
  }

  const openResetPasswordModal = (user) => {
    setSelectedUser(user)
    setNewPassword('')
    setShowResetPasswordModal(true)
  }

  // Handlers para simpatizantes
  const openEditSimpatizanteModal = (simpatizante) => {
    setSelectedSimpatizante(simpatizante)
    setEditFormData({
      nombre: simpatizante.nombre || '',
      cedula: simpatizante.cedula || '',
      telefono: simpatizante.telefono || '',
      email: simpatizante.email || '',
      provincia: simpatizante.provincia || '',
      municipio: simpatizante.municipio || '',
      colegio_electoral: simpatizante.colegio_electoral || '',
      estado: simpatizante.estado || 'pendiente',
      dirigenteId: simpatizante.dirigenteId || ''
    })
    setShowEditSimpatizanteModal(true)
  }

  const handleEditSimpatizante = async () => {
    if (!selectedSimpatizante) return
    setActionLoading('edit-simpatizante')
    try {
      const result = await updateSimpatizante(selectedSimpatizante.id, editFormData)
      if (result.success) {
        setSimpatizantes(prev => prev.map(s => s.id === selectedSimpatizante.id ? { ...s, ...editFormData } : s))
        setShowEditSimpatizanteModal(false)
        showToast('Simpatizante actualizado exitosamente', 'success')
      } else showToast(`Error: ${result.error}`, 'error')
    } catch (error) { 
      console.error(error)
      showToast('Error al actualizar simpatizante', 'error')
    } finally { setActionLoading(null) }
  }

  const handleCreateSimpatizante = async (formData) => {
    setActionLoading('create-simpatizante')
    try {
      const result = await createSimpatizante(formData)
      if (result.success) {
        await loadData()
        setShowCreateSimpatizanteModal(false)
        showToast('Simpatizante creado exitosamente', 'success')
      } else showToast(`Error: ${result.error}`, 'error')
    } catch (error) { 
      console.error(error)
      showToast('Error al crear simpatizante', 'error')
    } finally { setActionLoading(null) }
  }

  const handleDeleteSimpatizante = async (id) => {
    if (!window.confirm('¿Eliminar este simpatizante? Esta acción es irreversible.')) return
    setActionLoading(id)
    try {
      const result = await deleteSimpatizante(id)
      if (result.success) {
        setSimpatizantes(prev => prev.filter(s => s.id !== id))
        setStats(prev => ({ ...prev, totalSimpatizantes: (prev?.totalSimpatizantes || 1) - 1 }))
        showToast('Simpatizante eliminado exitosamente', 'success')
      } else showToast(`Error: ${result.error}`, 'error')
    } catch (error) { 
      console.error(error)
      showToast('Error al eliminar simpatizante', 'error')
    } finally { setActionLoading(null) }
  }

  // Preparar datos para exportación (memoizados para mejor performance)
  const exportDirigentesData = useMemo(() => {
    return filteredDirigentes.map(d => ({
      Nombre: d.nombre,
      Email: d.email,
      Teléfono: d.telefono || '',
      Cargo: d.cargo || '',
      Zona: d.zona_comite || '',
      Provincia: d.provincia || '',
      Municipio: d.municipio || '',
      Estado: d.activo ? 'Activo' : 'Inactivo',
      Aprobado: d.aprobado ? 'Sí' : 'No'
    }))
  }, [filteredDirigentes])

  const exportSimpatizantesData = useMemo(() => {
    return filteredSimpatizantes.map(s => {
      const dirigente = dirigentes.find(d => d.id === s.dirigenteId)
      return {
        Nombre: s.nombre,
        Cédula: s.cedula,
        Teléfono: s.telefono || '',
        Email: s.email || '',
        Provincia: s.provincia || '',
        Municipio: s.municipio || '',
        Colegio: s.colegio_electoral || '',
        Estado: s.estado,
        Dirigente: dirigente ? dirigente.nombre : 'Sin asignar',
        Fecha_Registro: s.createdAt ? new Date(s.createdAt.seconds * 1000).toLocaleDateString() : ''
      }
    })
  }, [filteredSimpatizantes, dirigentes])

  return (
    <div className="admin-dashboard">
      {/* Toast Notification */}
      {toast.show && (
        <div className={`toast-notification toast-${toast.type}`}>
          <i className={`fas ${toast.type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <div className="admin-logo">
            <i className="fas fa-flag"></i>
            <span>JRM</span>
          </div>
          <div className="admin-user-profile">
            <div className="admin-avatar">
              <i className="fas fa-user-shield"></i>
            </div>
            <div className="admin-user-info">
              <h3>{user?.nombre || 'Administrador'}</h3>
              <p><i className="fas fa-crown"></i> Admin</p>
            </div>
          </div>
        </div>

        <nav className="admin-nav">
          <button
            className={`nav-item ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => setActiveTab('stats')}
          >
            <i className="fas fa-chart-pie"></i>
            <span>Estadísticas</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'dirigentes' ? 'active' : ''}`}
            onClick={() => { setActiveTab('dirigentes'); setSearchTerm('') }}
          >
            <i className="fas fa-user-tie"></i>
            <span>Dirigentes</span>
            <span className="nav-badge">{stats?.totalDirigentes || 0}</span>
          </button>
          <button
            className={`nav-item ${activeTab === 'simpatizantes' ? 'active' : ''}`}
            onClick={() => { setActiveTab('simpatizantes'); setSearchTerm('') }}
          >
            <i className="fas fa-users"></i>
            <span>Simpatizantes</span>
            <span className="nav-badge">{stats?.totalSimpatizantes || 0}</span>
          </button>
        </nav>

        <div className="admin-sidebar-footer">
          <button className="nav-item" onClick={loadData}>
            <i className="fas fa-sync-alt"></i>
            <span>Recargar Datos</span>
          </button>
          <button className="nav-item nav-item-danger" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i>
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main-content">
        {/* Top Bar */}
        <div className="admin-topbar">
          <div className="topbar-left">
            <button className="back-btn" onClick={() => navigate('/')} title="Volver al inicio">
              <i className="fas fa-arrow-left"></i>
            </button>
            <div className="topbar-title-section">
              <h1>
                {activeTab === 'stats' && (
                  <><i className="fas fa-chart-pie"></i> Panel de Estadísticas</>
                )}
                {activeTab === 'dirigentes' && (
                  <><i className="fas fa-user-tie"></i> Gestión de Dirigentes</>
                )}
                {activeTab === 'simpatizantes' && (
                  <><i className="fas fa-users"></i> Padrón de Simpatizantes</>
                )}
              </h1>
              <p>
                {activeTab === 'stats' && 'Visualiza métricas y analíticas del sistema'}
                {activeTab === 'dirigentes' && 'Administra y supervisa dirigentes del movimiento'}
                {activeTab === 'simpatizantes' && 'Control total del padrón electoral'}
              </p>
            </div>
          </div>
          <div className="topbar-right">
            {(activeTab === 'dirigentes' || activeTab === 'simpatizantes') && (
              <div className="topbar-search">
                <i className="fas fa-search"></i>
                <input
                  type="text"
                  placeholder={`Buscar ${activeTab}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            )}
            <div className="topbar-actions">
              <button className="topbar-icon-btn" title="Ayuda" onClick={() => showToast('Sección de ayuda próximamente', 'success')}>
                <i className="fas fa-question-circle"></i>
              </button>
              <button className="topbar-icon-btn" title="Usuario">
                <i className="fas fa-user-circle"></i>
              </button>
            </div>
          </div>
        </div>

        {loading && !stats ? (
          <div className="content-card">
            <div className="content-card-body" style={{ textAlign: 'center', padding: '4rem' }}>
              <div className="spinner"></div>
              <p style={{ marginTop: '1rem', color: '#64748B' }}>Cargando datos...</p>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'stats' && (
              <div id="admin-report">
                {/* Modern Stats Cards */}
                <div className="modern-stats-grid">
                  <div className="modern-stat-card">
                    <div className="modern-stat-card::before"></div>
                    <div className="stat-card-header">
                      <div className="stat-card-icon primary">
                        <i className="fas fa-user-tie"></i>
                      </div>
                      <div className={`stat-card-trend ${trends.dirigentes >= 0 ? 'up' : 'down'}`}>
                        <i className={`fas fa-arrow-${trends.dirigentes >= 0 ? 'up' : 'down'}`}></i>
                        <span>{Math.abs(trends.dirigentes)}%</span>
                      </div>
                    </div>
                    <div className="stat-card-body">
                      <h3>{stats?.totalDirigentes || 0}</h3>
                      <p>Total Dirigentes</p>
                    </div>
                    <div className="stat-card-footer">
                      <span className="stat-card-footer-text">{stats?.dirigentesActivos || 0} activos</span>
                      <a href="#" className="stat-card-footer-link" onClick={(e) => { e.preventDefault(); setActiveTab('dirigentes') }}>
                        Ver todos <i className="fas fa-arrow-right"></i>
                      </a>
                    </div>
                  </div>

                  <div className="modern-stat-card">
                    <div className="stat-card-header">
                      <div className="stat-card-icon success">
                        <i className="fas fa-users"></i>
                      </div>
                      <div className={`stat-card-trend ${trends.simpatizantes >= 0 ? 'up' : 'down'}`}>
                        <i className={`fas fa-arrow-${trends.simpatizantes >= 0 ? 'up' : 'down'}`}></i>
                        <span>{Math.abs(trends.simpatizantes)}%</span>
                      </div>
                    </div>
                    <div className="stat-card-body">
                      <h3>{stats?.totalSimpatizantes || 0}</h3>
                      <p>Total Simpatizantes</p>
                    </div>
                    <div className="stat-card-footer">
                      <span className="stat-card-footer-text">Padrón completo</span>
                      <a href="#" className="stat-card-footer-link" onClick={(e) => { e.preventDefault(); setActiveTab('simpatizantes') }}>
                        Ver todos <i className="fas fa-arrow-right"></i>
                      </a>
                    </div>
                  </div>

                  <div className="modern-stat-card">
                    <div className="stat-card-header">
                      <div className="stat-card-icon warning">
                        <i className="fas fa-clock"></i>
                      </div>
                      <div className={`stat-card-trend ${trends.pendientes <= 0 ? 'up' : 'down'}`}>
                        <i className={`fas fa-arrow-${trends.pendientes <= 0 ? 'down' : 'up'}`}></i>
                        <span>{Math.abs(trends.pendientes)}%</span>
                      </div>
                    </div>
                    <div className="stat-card-body">
                      <h3>{stats?.simpatizantesPendientes || 0}</h3>
                      <p>Pendientes de Gestión</p>
                    </div>
                    <div className="stat-card-footer">
                      <span className="stat-card-footer-text">Requieren atención</span>
                      <a href="#" className="stat-card-footer-link">
                        Gestionar <i className="fas fa-arrow-right"></i>
                      </a>
                    </div>
                  </div>

                  <div className="modern-stat-card">
                    <div className="stat-card-header">
                      <div className="stat-card-icon success">
                        <i className="fas fa-check-double"></i>
                      </div>
                      <div className={`stat-card-trend ${trends.confirmados >= 0 ? 'up' : 'down'}`}>
                        <i className={`fas fa-arrow-${trends.confirmados >= 0 ? 'up' : 'down'}`}></i>
                        <span>{Math.abs(trends.confirmados)}%</span>
                      </div>
                    </div>
                    <div className="stat-card-body">
                      <h3>{stats?.simpatizantesConfirmados || 0}</h3>
                      <p>Votos Confirmados</p>
                    </div>
                    <div className="stat-card-footer">
                      <span className="stat-card-footer-text">Meta alcanzada</span>
                      <a href="#" className="stat-card-footer-link">
                        Detalles <i className="fas fa-arrow-right"></i>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Charts Section */}
                <div className="content-card">
                  <div className="content-card-header">
                    <div>
                      <h3>Analítica de Datos</h3>
                      <p className="content-card-subtitle">Visualización de métricas clave y tendencias</p>
                    </div>
                    <div className="content-card-actions">
                      <ExportPDFButton
                        elementId="admin-report"
                        filename="reporte-jrm-prm.pdf"
                        label="Exportar PDF"
                      />
                    </div>
                  </div>
                  <div className="content-card-body">
                    <div className="charts-modern-grid">
                      <div className="chart-modern-card">
                        <h4>Tendencia de Registros</h4>
                        <SimpatizantesTrend data={stats?.trend} />
                      </div>
                      <div className="chart-modern-card">
                        <h4>Distribución Geográfica</h4>
                        <ProvinciaDistribution data={stats?.porProvincia} />
                      </div>
                      <div className="chart-modern-card">
                        <h4>Embudo de Conversión</h4>
                        <ConversionFunnel data={stats?.embudo} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {(activeTab === 'dirigentes' || activeTab === 'simpatizantes') && (
              <div className="content-card">
                <div className="content-card-header">
                  <div>
                    <h3>
                      <i className={`fas ${activeTab === 'dirigentes' ? 'fa-user-tie' : 'fa-users'}`}></i>
                      {' '}{activeTab === 'dirigentes' ? 'Dirigentes' : 'Simpatizantes'}
                    </h3>
                    <p className="content-card-subtitle">
                      {getSortedAndFilteredData().length} {activeTab === 'dirigentes' ? 'dirigentes' : 'simpatizantes'} 
                      {searchTerm && ' encontrados'} • Mostrando {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, getSortedAndFilteredData().length)} de {getSortedAndFilteredData().length}
                    </p>
                  </div>
                  <div className="content-card-actions">
                    {activeTab === 'simpatizantes' && (
                      <button
                        className="modern-btn modern-btn-primary"
                        onClick={() => setShowCreateSimpatizanteModal(true)}
                      >
                        <i className="fas fa-plus"></i> Nuevo Simpatizante
                      </button>
                    )}
                    <ExportCSVButton
                      data={activeTab === 'dirigentes' ? exportDirigentesData : exportSimpatizantesData}
                      filename={`${activeTab}-jrm-prm-${new Date().toLocaleDateString()}.csv`}
                      label="Exportar CSV"
                    />
                  </div>
                </div>

                <div className="content-card-body">
                  {/* Filtros Avanzados */}
                  {activeTab === 'simpatizantes' && (
                    <div className="advanced-filters">
                      <div className="filter-group">
                        <label><i className="fas fa-filter"></i> Estado:</label>
                        <select className="filter-select" value={filterState} onChange={(e) => setFilterState(e.target.value)}>
                          <option value="all">Todos</option>
                          <option value="pendiente">Pendiente</option>
                          <option value="llamado">Llamado</option>
                          <option value="confirmado">Confirmado</option>
                          <option value="no_contesta">No Contesta</option>
                        </select>
                      </div>
                      <div className="filter-group">
                        <label><i className="fas fa-map-marker-alt"></i> Provincia:</label>
                        <select className="filter-select" value={filterProvincia} onChange={(e) => setFilterProvincia(e.target.value)}>
                          <option value="all">Todas</option>
                          {provinciasUnicas.map(p => (
                            <option key={p} value={p}>{p}</option>
                          ))}
                        </select>
                      </div>
                      <button 
                        className="modern-btn modern-btn-outline" 
                        onClick={() => { setFilterState('all'); setFilterProvincia('all'); }}
                        title="Limpiar filtros"
                      >
                        <i className="fas fa-times"></i> Limpiar
                      </button>
                    </div>
                  )}

                  <div className="modern-table-wrapper">
                    <table className="modern-table">
                      <thead>
                        {activeTab === 'dirigentes' ? (
                          <tr>
                            <th onClick={() => handleSort('nombre')} style={{ cursor: 'pointer' }}>
                              Usuario {sortField === 'nombre' && <i className={`fas fa-sort-${sortOrder === 'asc' ? 'up' : 'down'}`}></i>}
                            </th>
                            <th>Cargo / Zona</th>
                            <th onClick={() => handleSort('provincia')} style={{ cursor: 'pointer' }}>
                              Ubicación {sortField === 'provincia' && <i className={`fas fa-sort-${sortOrder === 'asc' ? 'up' : 'down'}`}></i>}
                            </th>
                            <th>Estado</th>
                            <th style={{ textAlign: 'center' }}>Acciones</th>
                          </tr>
                        ) : (
                          <tr>
                            <th onClick={() => handleSort('nombre')} style={{ cursor: 'pointer' }}>
                              Usuario {sortField === 'nombre' && <i className={`fas fa-sort-${sortOrder === 'asc' ? 'up' : 'down'}`}></i>}
                            </th>
                            <th>Contacto</th>
                            <th onClick={() => handleSort('provincia')} style={{ cursor: 'pointer' }}>
                              Ubicación {sortField === 'provincia' && <i className={`fas fa-sort-${sortOrder === 'asc' ? 'up' : 'down'}`}></i>}
                            </th>
                            <th onClick={() => handleSort('estado')} style={{ cursor: 'pointer' }}>
                              Estado {sortField === 'estado' && <i className={`fas fa-sort-${sortOrder === 'asc' ? 'up' : 'down'}`}></i>}
                            </th>
                            <th>Dirigente</th>
                            <th style={{ textAlign: 'center' }}>Acciones</th>
                          </tr>
                        )}
                      </thead>
                      <tbody>
                        {activeTab === 'dirigentes' ? (
                          getPaginatedData().length === 0 ? (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: '#94A3B8' }}>
                              <i className="fas fa-inbox" style={{ fontSize: '3rem', marginBottom: '1rem', display: 'block', opacity: 0.3 }}></i>
                              No se encontraron dirigentes.
                            </td></tr>
                          ) : (
                            getPaginatedData().map(d => (
                              <tr key={d.id}>
                                <td>
                                  <div className="table-user-cell">
                                    <div className="table-avatar">{d.nombre.charAt(0).toUpperCase()}</div>
                                    <div className="table-user-info">
                                      <strong>{d.nombre}</strong>
                                      <small>{d.email}</small>
                                    </div>
                                  </div>
                                </td>
                                <td>
                                  <div>
                                    <span style={{ fontWeight: 600, color: '#0F172A' }}>{d.cargo || 'N/A'}</span>
                                    <br />
                                    <small style={{ color: '#64748B' }}>{d.zona_comite || '-'}</small>
                                  </div>
                                </td>
                                <td>
                                  <span style={{ color: '#475569' }}>{d.provincia}</span>
                                </td>
                                <td>
                                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                    <span className={`modern-badge ${d.activo ? 'success' : 'danger'}`}>
                                      <i className={`fas fa-circle`}></i>
                                      {d.activo ? 'Activo' : 'Inactivo'}
                                    </span>
                                    {!d.aprobado && (
                                      <span className="modern-badge warning">
                                        <i className="fas fa-clock"></i>
                                        Pendiente
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td>
                                  <div className="action-buttons-group" style={{ justifyContent: 'center' }}>
                                    {!d.aprobado && (
                                      <button className="action-btn approve" onClick={() => handleApproveDirigente(d.id)} title="Aprobar">
                                        <i className="fas fa-check"></i>
                                      </button>
                                    )}
                                    <button className="action-btn edit" onClick={() => openEditModal(d)} title="Editar">
                                      <i className="fas fa-edit"></i>
                                    </button>
                                    <button className="action-btn assign" onClick={() => openResetPasswordModal(d)} title="Contraseña">
                                      <i className="fas fa-key"></i>
                                    </button>
                                    <button className="action-btn delete" onClick={() => handleDeleteDirigente(d.id)} title="Eliminar">
                                      <i className="fas fa-trash"></i>
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )
                        ) : (
                          getPaginatedData().length === 0 ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: '#94A3B8' }}>
                              <i className="fas fa-inbox" style={{ fontSize: '3rem', marginBottom: '1rem', display: 'block', opacity: 0.3 }}></i>
                              No se encontraron simpatizantes.
                            </td></tr>
                          ) : (
                            getPaginatedData().map(s => {
                              const dirigente = dirigentes.find(d => d.id === s.dirigenteId)
                              return (
                                <tr key={s.id}>
                                  <td>
                                    <div className="table-user-cell">
                                      <div className="table-avatar" style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}>
                                        {s.nombre.charAt(0).toUpperCase()}
                                      </div>
                                      <div className="table-user-info">
                                        <strong>{s.nombre}</strong>
                                        <small>{s.cedula}</small>
                                      </div>
                                    </div>
                                  </td>
                                  <td>
                                    <div>
                                      <span style={{ color: '#475569' }}>{s.telefono || 'N/A'}</span>
                                      {s.email && (
                                        <>
                                          <br />
                                          <small style={{ color: '#94A3B8' }}>{s.email}</small>
                                        </>
                                      )}
                                    </div>
                                  </td>
                                  <td>
                                    <span style={{ color: '#475569' }}>{s.provincia}</span>
                                  </td>
                                  <td>
                                    <span className={`modern-badge ${getEstadoBadgeClass(s.estado)}`}>
                                      <i className={`fas ${getEstadoIcon(s.estado)}`}></i>
                                      {s.estado}
                                    </span>
                                  </td>
                                  <td>
                                    {dirigente ? (
                                      <span className="modern-badge primary" style={{ fontSize: '0.8rem' }}>
                                        <i className="fas fa-user-tie"></i>
                                        {dirigente.nombre}
                                      </span>
                                    ) : (
                                      <span className="modern-badge secondary" style={{ fontSize: '0.8rem' }}>
                                        <i className="fas fa-user-slash"></i>
                                        Sin asignar
                                      </span>
                                    )}
                                  </td>
                                  <td>
                                    <div className="action-buttons-group" style={{ justifyContent: 'center' }}>
                                      <button className="action-btn edit" onClick={() => openEditSimpatizanteModal(s)} title="Editar">
                                        <i className="fas fa-edit"></i>
                                      </button>
                                      <button className="action-btn assign" onClick={() => { setSelectedSimpatizante(s); setShowAssignModal(true) }} title="Asignar">
                                        <i className="fas fa-user-plus"></i>
                                      </button>
                                      <button className="action-btn approve" onClick={() => { setSelectedSimpatizante(s); setShowConvertModal(true) }} title="Convertir">
                                        <i className="fas fa-user-tie"></i>
                                      </button>
                                      <button className="action-btn delete" onClick={() => handleDeleteSimpatizante(s.id)} title="Eliminar">
                                        <i className="fas fa-trash"></i>
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              )
                            })
                          )
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Paginación */}
                  {totalPages > 1 && (
                    <div className="pagination">
                      <button 
                        className="pagination-btn" 
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                      >
                        <i className="fas fa-chevron-left"></i> Anterior
                      </button>
                      
                      <div className="pagination-pages">
                        {[...Array(totalPages)].map((_, i) => {
                          const page = i + 1
                          // Mostrar solo páginas cercanas
                          if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                            return (
                              <button
                                key={page}
                                className={`pagination-page ${currentPage === page ? 'active' : ''}`}
                                onClick={() => setCurrentPage(page)}
                              >
                                {page}
                              </button>
                            )
                          } else if (page === currentPage - 2 || page === currentPage + 2) {
                            return <span key={page} className="pagination-ellipsis">...</span>
                          }
                          return null
                        })}
                      </div>

                      <button 
                        className="pagination-btn"
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                      >
                        Siguiente <i className="fas fa-chevron-right"></i>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {/* Modales (Reutilizando estilos modernos) */}
      {showAssignModal && (
        <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3><i className="fas fa-user-plus"></i> Asignar Simpatizante</h3>
              <button className="close" onClick={() => setShowAssignModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <p>Asignar <strong>{selectedSimpatizante?.nombre}</strong> a un dirigente:</p>
              <div className="dirigentes-list-scroll">
                {dirigentes.filter(d => d.activo && d.aprobado).map(d => (
                  <div key={d.id} className="dirigente-item" onClick={() => handleAssignSimpatizante(d.id)}>
                    <div className="d-info">
                      <strong>{d.nombre}</strong>
                      <small>{d.cargo} • {d.provincia}</small>
                    </div>
                    <i className="fas fa-chevron-right"></i>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {showEditModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3><i className="fas fa-edit"></i> Editar Usuario</h3>
              <button className="close" onClick={() => setShowEditModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Nombre</label>
                  <input type="text" className="input-modern" value={editFormData.nombre} onChange={e => setEditFormData({ ...editFormData, nombre: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" className="input-modern" value={editFormData.email} onChange={e => setEditFormData({ ...editFormData, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Teléfono</label>
                  <input type="text" className="input-modern" value={editFormData.telefono} onChange={e => setEditFormData({ ...editFormData, telefono: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Cargo</label>
                  <input type="text" className="input-modern" value={editFormData.cargo} onChange={e => setEditFormData({ ...editFormData, cargo: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Zona / Comité</label>
                  <input type="text" className="input-modern" value={editFormData.zona_comite} onChange={e => setEditFormData({ ...editFormData, zona_comite: e.target.value })} />
                </div>
              </div>
              <div className="modal-actions">
                <button className="btn btn-primary" onClick={handleEditUser} disabled={actionLoading === 'edit-user'}>
                  {actionLoading === 'edit-user' ? (
                    <><i className="fas fa-spinner fa-spin"></i> Guardando...</>
                  ) : (
                    <><i className="fas fa-save"></i> Guardar Cambios</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showResetPasswordModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowResetPasswordModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3><i className="fas fa-key"></i> Nueva Contraseña</h3>
              <button className="close" onClick={() => setShowResetPasswordModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <p>Usuario: <strong>{selectedUser.nombre}</strong></p>
              <input
                type="password"
                className="input-modern"
                placeholder="Mínimo 6 caracteres"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
              />
              <div className="modal-actions">
                <button className="btn btn-primary" onClick={handleResetPassword} disabled={actionLoading === 'reset-password'}>
                  {actionLoading === 'reset-password' ? (
                    <><i className="fas fa-spinner fa-spin"></i> Procesando...</>
                  ) : (
                    <><i className="fas fa-key"></i> Restablecer</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showConvertModal && selectedSimpatizante && (
        <div className="modal-overlay" onClick={() => setShowConvertModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3><i className="fas fa-user-tie"></i> Promover a Dirigente</h3>
              <button className="close" onClick={() => setShowConvertModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <ConvertToDirigenteForm
                simpatizante={selectedSimpatizante}
                onConvert={handleConvertSimpatizante}
                onCancel={() => setShowConvertModal(false)}
                loading={actionLoading === 'convert-user'}
              />
            </div>
          </div>
        </div>
      )}

      {showEditSimpatizanteModal && selectedSimpatizante && (
        <div className="modal-overlay" onClick={() => setShowEditSimpatizanteModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3><i className="fas fa-edit"></i> Editar Simpatizante</h3>
              <button className="close" onClick={() => setShowEditSimpatizanteModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Nombre Completo</label>
                  <input type="text" className="input-modern" value={editFormData.nombre} onChange={e => setEditFormData({ ...editFormData, nombre: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Cédula</label>
                  <input type="text" className="input-modern" value={editFormData.cedula} onChange={e => setEditFormData({ ...editFormData, cedula: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Teléfono</label>
                  <input type="tel" className="input-modern" value={editFormData.telefono} onChange={e => setEditFormData({ ...editFormData, telefono: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" className="input-modern" value={editFormData.email} onChange={e => setEditFormData({ ...editFormData, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Provincia</label>
                  <input type="text" className="input-modern" value={editFormData.provincia} onChange={e => setEditFormData({ ...editFormData, provincia: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Municipio</label>
                  <input type="text" className="input-modern" value={editFormData.municipio} onChange={e => setEditFormData({ ...editFormData, municipio: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Colegio Electoral</label>
                  <input type="text" className="input-modern" value={editFormData.colegio_electoral} onChange={e => setEditFormData({ ...editFormData, colegio_electoral: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Estado</label>
                  <select className="input-modern" value={editFormData.estado} onChange={e => setEditFormData({ ...editFormData, estado: e.target.value })}>
                    <option value="pendiente">Pendiente</option>
                    <option value="llamado">Llamado</option>
                    <option value="confirmado">Confirmado</option>
                    <option value="no_contesta">No Contesta</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Dirigente Asignado</label>
                  <select className="input-modern" value={editFormData.dirigenteId} onChange={e => setEditFormData({ ...editFormData, dirigenteId: e.target.value })}>
                    <option value="">Sin asignar</option>
                    {dirigentes.filter(d => d.activo && d.aprobado).map(d => (
                      <option key={d.id} value={d.id}>{d.nombre} - {d.provincia}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button className="btn btn-secondary" onClick={() => setShowEditSimpatizanteModal(false)}>
                  <i className="fas fa-times"></i> Cancelar
                </button>
                <button className="btn btn-primary" onClick={handleEditSimpatizante} disabled={actionLoading === 'edit-simpatizante'}>
                  {actionLoading === 'edit-simpatizante' ? (
                    <><i className="fas fa-spinner fa-spin"></i> Guardando...</>
                  ) : (
                    <><i className="fas fa-save"></i> Guardar Cambios</>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showCreateSimpatizanteModal && (
        <div className="modal-overlay" onClick={() => setShowCreateSimpatizanteModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3><i className="fas fa-plus-circle"></i> Crear Nuevo Simpatizante</h3>
              <button className="close" onClick={() => setShowCreateSimpatizanteModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <CreateSimpatizanteForm
                onCreate={handleCreateSimpatizante}
                onCancel={() => setShowCreateSimpatizanteModal(false)}
                loading={actionLoading === 'create-simpatizante'}
                dirigentes={dirigentes.filter(d => d.activo && d.aprobado)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function getEstadoColor(estado) {
  const colors = { 'pendiente': 'warning', 'llamado': 'primary', 'confirmado': 'success', 'no_contesta': 'danger' }
  return colors[estado] || 'secondary'
}

function getEstadoBadgeClass(estado) {
  const classes = {
    'pendiente': 'warning',
    'llamado': 'primary',
    'confirmado': 'success',
    'no_contesta': 'danger'
  }
  return classes[estado] || 'secondary'
}

function getEstadoIcon(estado) {
  const icons = {
    'pendiente': 'fa-clock',
    'llamado': 'fa-phone',
    'confirmado': 'fa-check-circle',
    'no_contesta': 'fa-times-circle'
  }
  return icons[estado] || 'fa-circle'
}

function ConvertToDirigenteForm({ simpatizante, onConvert, onCancel, loading }) {
  const [formData, setFormData] = useState({
    usuario: '', email: simpatizante?.email || '', password: '', cargo: '', zona_comite: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onConvert(formData.usuario, formData.email, formData.password, formData.cargo, formData.zona_comite)
  }

  return (
    <form onSubmit={handleSubmit} className="modern-form">
      <div className="form-grid">
        <div className="form-group">
          <label>Usuario (Login) *</label>
          <input type="text" className="input-modern" required value={formData.usuario} onChange={e => setFormData({ ...formData, usuario: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input type="email" className="input-modern" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Contraseña *</label>
          <input type="password" className="input-modern" required minLength={6} value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Cargo</label>
          <input type="text" className="input-modern" value={formData.cargo} onChange={e => setFormData({ ...formData, cargo: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Zona</label>
          <input type="text" className="input-modern" value={formData.zona_comite} onChange={e => setFormData({ ...formData, zona_comite: e.target.value })} />
        </div>
      </div>
      <div className="modal-actions">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Procesando...' : 'Confirmar Conversión'}
        </button>
      </div>
    </form>
  )
}

function CreateSimpatizanteForm({ onCreate, onCancel, loading, dirigentes }) {
  const [formData, setFormData] = useState({
    nombre: '',
    cedula: '',
    telefono: '',
    email: '',
    provincia: '',
    municipio: '',
    colegio_electoral: '',
    estado: 'pendiente',
    dirigenteId: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.nombre || !formData.cedula) {
      alert('Nombre y cédula son obligatorios')
      return
    }
    onCreate(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="modern-form">
      <div className="form-grid">
        <div className="form-group">
          <label>Nombre Completo *</label>
          <input 
            type="text" 
            className="input-modern" 
            required 
            value={formData.nombre} 
            onChange={e => setFormData({ ...formData, nombre: e.target.value })} 
          />
        </div>
        <div className="form-group">
          <label>Cédula *</label>
          <input 
            type="text" 
            className="input-modern" 
            required 
            value={formData.cedula} 
            onChange={e => setFormData({ ...formData, cedula: e.target.value })} 
          />
        </div>
        <div className="form-group">
          <label>Teléfono</label>
          <input 
            type="tel" 
            className="input-modern" 
            value={formData.telefono} 
            onChange={e => setFormData({ ...formData, telefono: e.target.value })} 
          />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input 
            type="email" 
            className="input-modern" 
            value={formData.email} 
            onChange={e => setFormData({ ...formData, email: e.target.value })} 
          />
        </div>
        <div className="form-group">
          <label>Provincia</label>
          <input 
            type="text" 
            className="input-modern" 
            value={formData.provincia} 
            onChange={e => setFormData({ ...formData, provincia: e.target.value })} 
          />
        </div>
        <div className="form-group">
          <label>Municipio</label>
          <input 
            type="text" 
            className="input-modern" 
            value={formData.municipio} 
            onChange={e => setFormData({ ...formData, municipio: e.target.value })} 
          />
        </div>
        <div className="form-group">
          <label>Colegio Electoral</label>
          <input 
            type="text" 
            className="input-modern" 
            value={formData.colegio_electoral} 
            onChange={e => setFormData({ ...formData, colegio_electoral: e.target.value })} 
          />
        </div>
        <div className="form-group">
          <label>Estado Inicial</label>
          <select 
            className="input-modern" 
            value={formData.estado} 
            onChange={e => setFormData({ ...formData, estado: e.target.value })}
          >
            <option value="pendiente">Pendiente</option>
            <option value="llamado">Llamado</option>
            <option value="confirmado">Confirmado</option>
            <option value="no_contesta">No Contesta</option>
          </select>
        </div>
        <div className="form-group">
          <label>Asignar Dirigente (Opcional)</label>
          <select 
            className="input-modern" 
            value={formData.dirigenteId} 
            onChange={e => setFormData({ ...formData, dirigenteId: e.target.value })}
          >
            <option value="">Sin asignar</option>
            {dirigentes.map(d => (
              <option key={d.id} value={d.id}>{d.nombre} - {d.provincia}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="modal-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Creando...' : 'Crear Simpatizante'}
        </button>
      </div>
    </form>
  )
}

export default AdminDashboard
