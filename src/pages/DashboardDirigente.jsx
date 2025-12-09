import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  getSimpatizantesByDirigente,
  createSimpatizante,
  updateLlamadaEstado
} from '../services/simpatizanteService'
import { updateDirigente } from '../services/adminService'
import './Dashboard.css'

function DashboardDirigente() {
  const { user } = useAuth()
  const [activeView, setActiveView] = useState('resumen') // resumen, lista, agregar, perfil
  const [stats, setStats] = useState({
    simpatizantes: 0,
    llamadas: 0,
    confirmados: 0,
    pendientes: 0
  })
  const [simpatizantes, setSimpatizantes] = useState([])
  const [filteredSimpatizantes, setFilteredSimpatizantes] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [selectedSimpatizante, setSelectedSimpatizante] = useState(null)
  const [showCallModal, setShowCallModal] = useState(false)
  const [callNotes, setCallNotes] = useState('')
  const [callStatus, setCallStatus] = useState('llamado')

  useEffect(() => {
    loadData()
  }, [user])

  useEffect(() => {
    // Lógica de filtrado
    if (!searchTerm) {
      setFilteredSimpatizantes(simpatizantes)
    } else {
      const lowerTerm = searchTerm.toLowerCase()
      const filtered = simpatizantes.filter(s =>
        s.nombre.toLowerCase().includes(lowerTerm) ||
        s.cedula.includes(searchTerm) ||
        s.telefono.includes(searchTerm) ||
        (s.municipio && s.municipio.toLowerCase().includes(lowerTerm))
      )
      setFilteredSimpatizantes(filtered)
    }
  }, [searchTerm, simpatizantes])

  const loadData = async () => {
    if (!user?.uid) return
    setLoading(true)
    try {
      const result = await getSimpatizantesByDirigente(user.uid)

      if (result.success) {
        const data = result.data
        setSimpatizantes(data)
        setFilteredSimpatizantes(data)

        // Calcular estadísticas
        setStats({
          simpatizantes: data.length,
          llamadas: data.filter(s => s.estado === 'llamado').length,
          confirmados: data.filter(s => s.estado === 'confirmado').length,
          pendientes: data.filter(s => s.estado === 'pendiente').length
        })
      }
    } catch (error) {
      console.error('Error al cargar datos:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRegisterCall = async (e) => {
    e.preventDefault()
    if (!selectedSimpatizante) return

    setActionLoading(true)
    try {
      const result = await updateLlamadaEstado(selectedSimpatizante.id, callStatus, callNotes)
      if (result.success) {
        alert('Estado actualizado correctamente')
        setShowCallModal(false)
        setCallNotes('')
        setSelectedSimpatizante(null)
        await loadData() // Recargar datos de la BD
      } else {
        alert('Error al actualizar estado')
      }
    } catch (error) {
      console.error('Error:', error)
    } finally {
      setActionLoading(false)
    }
  }

  const openCallModal = (simpatizante) => {
    setSelectedSimpatizante(simpatizante)
    setCallStatus(simpatizante.estado || 'llamado')
    setCallNotes(simpatizante.notas || '')
    setShowCallModal(true)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <section className="dashboard-section">
      <div className="container">
        <div className="dashboard-header no-print">
          <div>
            <h2>Panel de Dirigente</h2>
            <p>Bienvenido, <strong>{user?.nombre || 'Dirigente'}</strong></p>
          </div>
          <div className="header-actions">
            <button
              className={`btn ${activeView === 'resumen' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveView('resumen')}
            >
              <i className="fas fa-home"></i> Resumen
            </button>
            <button
              className={`btn ${activeView === 'lista' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveView('lista')}
            >
              <i className="fas fa-users"></i> Mis Simpatizantes
            </button>
            <button
              className={`btn ${activeView === 'agregar' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveView('agregar')}
            >
              <i className="fas fa-user-plus"></i> Nuevo Registro
            </button>
            <button
              className={`btn ${activeView === 'perfil' ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setActiveView('perfil')}
            >
              <i className="fas fa-user-cog"></i> Mi Perfil
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading-container"><div className="spinner"></div> Cargando datos...</div>
        ) : (
          <>
            {activeView === 'resumen' && (
              <div className="dashboard-stats-container">
                <div className="dashboard-stats">
                  <div className="stat-card">
                    <div className="stat-icon"><i className="fas fa-users"></i></div>
                    <div className="stat-content">
                      <h3>{stats.simpatizantes}</h3>
                      <p>Total Registrados</p>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon warning"><i className="fas fa-clock"></i></div>
                    <div className="stat-content">
                      <h3>{stats.pendientes}</h3>
                      <p>Pendientes de Llamar</p>
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon success"><i className="fas fa-check-circle"></i></div>
                    <div className="stat-content">
                      <h3>{stats.confirmados}</h3>
                      <p>Confirmados</p>
                    </div>
                  </div>

                  <div className="stat-card goal-card">
                    <div className="stat-icon primary">
                      <i className="fas fa-trophy"></i>
                    </div>
                    <div className="stat-content">
                      <div className="goal-header">
                        <h3>{Math.round((stats.simpatizantes / (user?.meta || 50)) * 100)}%</h3>
                        <span className="goal-label">Meta: {user?.meta || 50}</span>
                      </div>
                      <div className="progress-bar-container">
                        <div
                          className="progress-bar"
                          style={{ width: `${Math.min((stats.simpatizantes / (user?.meta || 50)) * 100, 100)}%` }}
                        ></div>
                      </div>
                      <p className="goal-text">{stats.simpatizantes} de {user?.meta || 50} logrados</p>
                    </div>
                  </div>
                </div>

                <div className="recent-activity-section">
                  <h3><i className="fas fa-history"></i> Actividad Reciente</h3>
                  {simpatizantes.length === 0 ? (
                    <p className="empty-text">No hay actividad reciente. ¡Empieza registrando simpatizantes!</p>
                  ) : (
                    <div className="activity-list">
                      {simpatizantes.slice(0, 5).map(s => (
                        <div key={s.id} className="activity-item">
                          <div className={`activity-icon ${s.estado === 'confirmado' ? 'success' : 'primary'}`}>
                            <i className={`fas ${s.estado === 'confirmado' ? 'fa-check' : 'fa-user'}`}></i>
                          </div>
                          <div className="activity-content">
                            <p><strong>{s.nombre}</strong> - {s.provincia}</p>
                            <small>Estado: <span className={`badge badge-${getEstadoColor(s.estado)}`}>{s.estado}</span></small>
                          </div>
                          <button className="btn-icon" onClick={() => openCallModal(s)} title="Gestionar">
                            <i className="fas fa-edit"></i>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeView === 'lista' && (
              <div className="simpatizantes-list-view">
                <div className="list-header no-print">
                  <h3>Mi Padrón de Simpatizantes</h3>
                  <div className="list-actions">
                    <div className="search-box">
                      <i className="fas fa-search"></i>
                      <input
                        type="text"
                        placeholder="Buscar por nombre, cédula..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input-search"
                      />
                    </div>
                    <button className="btn btn-small btn-info" onClick={handlePrint}>
                      <i className="fas fa-print"></i> Imprimir
                    </button>
                    <button className="btn btn-small btn-success" onClick={() => setActiveView('agregar')}>
                      <i className="fas fa-plus"></i> Agregar
                    </button>
                  </div>
                </div>

                {/* Encabezado solo para impresión */}
                <div className="print-header">
                  <h2>Reporte de Simpatizantes - JRM</h2>
                  <p><strong>Dirigente:</strong> {user?.nombre}</p>
                  <p><strong>Fecha:</strong> {new Date().toLocaleDateString()}</p>
                  <p><strong>Total Registros:</strong> {filteredSimpatizantes.length}</p>
                </div>

                <div className="table-responsive">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Nombre</th>
                        <th>Teléfono</th>
                        <th>Cédula</th>
                        <th>Municipio</th>
                        <th>Estado</th>
                        <th className="no-print">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredSimpatizantes.length === 0 ? (
                        <tr>
                          <td colSpan="6" className="empty-state">
                            {searchTerm ? 'No se encontraron resultados.' : 'No tienes simpatizantes registrados aún.'}
                          </td>
                        </tr>
                      ) : (
                        filteredSimpatizantes.map(s => (
                          <tr key={s.id}>
                            <td>
                              <div className="user-info">
                                <strong>{s.nombre}</strong>
                              </div>
                            </td>
                            <td><a href={`tel:${s.telefono}`}>{s.telefono}</a></td>
                            <td>{s.cedula}</td>
                            <td>{s.municipio}</td>
                            <td>
                              <span className={`badge badge-${getEstadoColor(s.estado)}`}>
                                {s.estado}
                              </span>
                            </td>
                            <td className="no-print">
                              <button
                                className="btn btn-small btn-primary"
                                onClick={() => openCallModal(s)}
                              >
                                <i className="fas fa-phone-alt"></i>
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeView === 'agregar' && (
              <RegisterSimpatizanteForm
                onSuccess={() => {
                  setActiveView('lista')
                  loadData()
                }}
                onCancel={() => setActiveView('resumen')}
                dirigenteId={user.uid}
              />
            )}

            {activeView === 'perfil' && (
              <PerfilDirigenteForm
                user={user}
                onSuccess={() => alert('Perfil actualizado correctamente')}
              />
            )}
          </>
        )}
      </div>

      {/* Modal de Gestión de Llamada */}
      {showCallModal && selectedSimpatizante && (
        <div className="modal-overlay" onClick={() => setShowCallModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Gestionar: {selectedSimpatizante.nombre}</h3>
              <button className="close" onClick={() => setShowCallModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleRegisterCall}>
              <div className="modal-body">
                <div className="info-summary">
                  <p><i className="fas fa-phone"></i> <strong>Teléfono:</strong> <a href={`tel:${selectedSimpatizante.telefono}`}>{selectedSimpatizante.telefono}</a></p>
                  <p><i className="fas fa-map-marker-alt"></i> <strong>Ubicación:</strong> {selectedSimpatizante.municipio}, {selectedSimpatizante.provincia}</p>
                </div>

                <div className="form-group">
                  <label>Estado de la Gestión</label>
                  <select
                    value={callStatus}
                    onChange={(e) => setCallStatus(e.target.value)}
                    className="input-modern"
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="llamado">Llamado / Contactado</option>
                    <option value="confirmado">Confirmado (Voto Seguro)</option>
                    <option value="no_contesta">No Contesta</option>
                    <option value="rechazado">No Interesado</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Notas de la conversación</label>
                  <textarea
                    value={callNotes}
                    onChange={(e) => setCallNotes(e.target.value)}
                    className="input-modern"
                    rows="4"
                    placeholder="Escribe detalles importantes sobre la conversación..."
                  ></textarea>
                </div>
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn btn-primary" disabled={actionLoading}>
                  {actionLoading ? 'Guardando...' : 'Guardar Gestión'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowCallModal(false)}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

function RegisterSimpatizanteForm({ onSuccess, onCancel, dirigenteId }) {
  const [formData, setFormData] = useState({
    nombre: '',
    cedula: '',
    telefono: '',
    provincia: '',
    municipio: '',
    direccion: '',
    colegio_electoral: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const result = await createSimpatizante({
        ...formData,
        dirigenteId,
        usuario: formData.cedula // Usar cédula como usuario temporal
      })

      if (result.success) {
        alert('Simpatizante registrado exitosamente')
        onSuccess()
      } else {
        alert('Error al registrar: ' + result.error)
      }
    } catch (error) {
      console.error(error)
      alert('Error inesperado')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="register-form-container">
      <h3>Registrar Nuevo Simpatizante</h3>
      <form onSubmit={handleSubmit} className="modern-form">
        <div className="form-grid">
          <div className="form-group">
            <label>Nombre Completo</label>
            <input
              type="text"
              required
              value={formData.nombre}
              onChange={e => setFormData({ ...formData, nombre: e.target.value })}
              className="input-modern"
            />
          </div>
          <div className="form-group">
            <label>Cédula</label>
            <input
              type="text"
              required
              value={formData.cedula}
              onChange={e => setFormData({ ...formData, cedula: e.target.value })}
              className="input-modern"
            />
          </div>
          <div className="form-group">
            <label>Teléfono / WhatsApp</label>
            <input
              type="tel"
              required
              value={formData.telefono}
              onChange={e => setFormData({ ...formData, telefono: e.target.value })}
              className="input-modern"
            />
          </div>
          <div className="form-group">
            <label>Provincia</label>
            <input
              type="text"
              required
              value={formData.provincia}
              onChange={e => setFormData({ ...formData, provincia: e.target.value })}
              className="input-modern"
            />
          </div>
          <div className="form-group">
            <label>Municipio</label>
            <input
              type="text"
              required
              value={formData.municipio}
              onChange={e => setFormData({ ...formData, municipio: e.target.value })}
              className="input-modern"
            />
          </div>
          <div className="form-group">
            <label>Dirección / Sector</label>
            <input
              type="text"
              value={formData.direccion}
              onChange={e => setFormData({ ...formData, direccion: e.target.value })}
              className="input-modern"
            />
          </div>
          <div className="form-group">
            <label>Colegio Electoral (Opcional)</label>
            <input
              type="text"
              value={formData.colegio_electoral}
              onChange={e => setFormData({ ...formData, colegio_electoral: e.target.value })}
              className="input-modern"
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Registrando...' : 'Registrar Simpatizante'}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancelar
          </button>
        </div>
      </form>
    </div>
  )
}

function PerfilDirigenteForm({ user, onSuccess }) {
  const [formData, setFormData] = useState({
    nombre: user?.nombre || '',
    telefono: user?.telefono || '',
    email: user?.email || '',
    provincia: user?.provincia || '',
    municipio: user?.municipio || '',
    zona_comite: user?.zona_comite || ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      // Usar user.uid si user.id no está disponible, pero idealmente user debe tener id
      const userId = user.uid || user.id
      const result = await updateDirigente(userId, formData)
      if (result.success) {
        onSuccess()
      } else {
        alert('Error al actualizar perfil: ' + result.error)
      }
    } catch (error) {
      console.error(error)
      alert('Error inesperado')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="profile-container">
      <h3>Mi Perfil de Dirigente</h3>
      <form onSubmit={handleSubmit} className="modern-form">
        <div className="form-grid">
          <div className="form-group">
            <label>Nombre Completo</label>
            <input
              type="text"
              value={formData.nombre}
              onChange={e => setFormData({ ...formData, nombre: e.target.value })}
              className="input-modern"
              disabled
            />
            <small className="help-text">Contacta al administrador para cambiar tu nombre.</small>
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={e => setFormData({ ...formData, email: e.target.value })}
              className="input-modern"
            />
          </div>
          <div className="form-group">
            <label>Teléfono</label>
            <input
              type="tel"
              value={formData.telefono}
              onChange={e => setFormData({ ...formData, telefono: e.target.value })}
              className="input-modern"
            />
          </div>
          <div className="form-group">
            <label>Provincia</label>
            <input
              type="text"
              value={formData.provincia}
              onChange={e => setFormData({ ...formData, provincia: e.target.value })}
              className="input-modern"
            />
          </div>
          <div className="form-group">
            <label>Municipio</label>
            <input
              type="text"
              value={formData.municipio}
              onChange={e => setFormData({ ...formData, municipio: e.target.value })}
              className="input-modern"
            />
          </div>
          <div className="form-group">
            <label>Zona / Comité</label>
            <input
              type="text"
              value={formData.zona_comite}
              onChange={e => setFormData({ ...formData, zona_comite: e.target.value })}
              className="input-modern"
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </div>
      </form>
    </div>
  )
}

function getEstadoColor(estado) {
  const colors = {
    'pendiente': 'warning',
    'llamado': 'primary',
    'confirmado': 'success',
    'no_contesta': 'danger',
    'rechazado': 'dark'
  }
  return colors[estado] || 'secondary'
}

export default DashboardDirigente
