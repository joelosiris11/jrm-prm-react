import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getProvincias, getMunicipios } from '../utils/municipios'
import { createSimpatizante } from '../services/simpatizanteService'
import { checkCedulaExists } from '../services/validationService'
import './Registro.css'

function RegistroSimpatizante() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    nombre_simpatizante: '',
    usuario_simpatizante: '',
    password_simpatizante: '',
    cedula_simpatizante: '',
    telefono_simpatizante: '',
    email_simpatizante: '',
    colegio_electoral: '',
    provincia: '',
    municipio: '',
    direccion: '',
    fecha_nacimiento: '',
    colaborar: 'si',
    acepta_invitaciones: false
  })
  const [provincias, setProvincias] = useState([])
  const [municipios, setMunicipios] = useState([])
  const [edad, setEdad] = useState(null)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    setProvincias(getProvincias())
  }, [])

  const calculateAge = (fecha) => {
    if (!fecha) return null
    const today = new Date()
    const birth = new Date(fecha)
    let age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--
    }
    return age
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))

    // Calcular edad si cambia la fecha de nacimiento
    if (name === 'fecha_nacimiento') {
      const calculatedAge = calculateAge(value)
      setEdad(calculatedAge)
    }

    // Limpiar error del campo
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }

    // Si cambia la provincia, actualizar municipios
    if (name === 'provincia') {
      setMunicipios(getMunicipios(value))
      setFormData(prev => ({ ...prev, municipio: '' }))
    }
  }

  const formatCedula = (value) => {
    // Formato: 000-0000000-0
    let cleaned = value.replace(/[^0-9]/g, '')
    let formatted = cleaned
    
    if (cleaned.length > 3) {
      formatted = cleaned.slice(0, 3) + '-' + cleaned.slice(3)
    }
    if (cleaned.length > 10) {
      formatted = cleaned.slice(0, 3) + '-' + cleaned.slice(3, 10) + '-' + cleaned.slice(10, 11)
    }
    
    return formatted.slice(0, 13)
  }

  const handleCedulaChange = async (e) => {
    const formatted = formatCedula(e.target.value)
    setFormData(prev => ({ ...prev, cedula_simpatizante: formatted }))
    
    // Validar cédula duplicada cuando esté completa
    if (/^\d{3}-\d{7}-\d{1}$/.test(formatted)) {
      const checkResult = await checkCedulaExists(formatted)
      if (checkResult.exists) {
        setErrors(prev => ({
          ...prev,
          cedula_simpatizante: checkResult.message
        }))
      } else if (errors.cedula_simpatizante && errors.cedula_simpatizante.includes('ya está registrada')) {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors.cedula_simpatizante
          return newErrors
        })
      }
    }
  }

  const validate = () => {
    const newErrors = {}

    if (!formData.nombre_simpatizante.trim()) {
      newErrors.nombre_simpatizante = 'El nombre es obligatorio'
    }

    if (!formData.usuario_simpatizante.trim()) {
      newErrors.usuario_simpatizante = 'El usuario es obligatorio'
    }

    if (!formData.password_simpatizante || formData.password_simpatizante.length < 6) {
      newErrors.password_simpatizante = 'La contraseña debe tener al menos 6 caracteres'
    }

    if (!/^\d{3}-\d{7}-\d{1}$/.test(formData.cedula_simpatizante)) {
      newErrors.cedula_simpatizante = 'La cédula debe tener el formato 000-0000000-0'
    }

    if (!formData.acepta_invitaciones) {
      newErrors.acepta_invitaciones = 'Debe aceptar recibir invitaciones'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validate()) {
      return
    }

    // Verificar cédula duplicada antes de enviar
    const cedulaCheck = await checkCedulaExists(formData.cedula_simpatizante)
    if (cedulaCheck.exists) {
      setErrors(prev => ({
        ...prev,
        cedula_simpatizante: cedulaCheck.message
      }))
      return
    }

    try {
      const result = await createSimpatizante({
        nombre: formData.nombre_simpatizante,
        usuario: formData.usuario_simpatizante,
        cedula: formData.cedula_simpatizante,
        telefono: formData.telefono_simpatizante,
        email: formData.email_simpatizante || '',
        colegio_electoral: formData.colegio_electoral,
        provincia: formData.provincia,
        municipio: formData.municipio,
        direccion: formData.direccion,
        fechaNacimiento: formData.fecha_nacimiento,
        edad: edad,
        colaborar: formData.colaborar,
        aceptaInvitaciones: formData.acepta_invitaciones,
        dirigenteId: user?.uid || null
      })

      if (result.success) {
        setSubmitted(true)
        setTimeout(() => {
          navigate('/')
        }, 3000)
      } else {
        alert(`Error al registrar: ${result.error}`)
      }
    } catch (error) {
      console.error('Error al registrar simpatizante:', error)
      alert('Error al registrar. Por favor, intenta de nuevo.')
    }
  }

  return (
    <section className="registro-section">
      <div className="container">
        <div className="form-container">
          <div className="form-header">
            <h2>Registro de Simpatizante</h2>
            <p>Únete a la Juventud Revolucionaria Moderna y sé parte del cambio</p>
          </div>
          
          {submitted ? (
            <div className="success-message">
              <i className="fas fa-check-circle"></i>
              <h3>¡Registro exitoso!</h3>
              <p>Tu información ha sido enviada. Un dirigente se contactará contigo pronto.</p>
            </div>
          ) : (
            <form className="registration-form" onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="nombre_simpatizante">Nombre Completo *</label>
                  <input
                    type="text"
                    id="nombre_simpatizante"
                    name="nombre_simpatizante"
                    value={formData.nombre_simpatizante}
                    onChange={handleChange}
                    required
                    className={errors.nombre_simpatizante ? 'error' : ''}
                  />
                  {errors.nombre_simpatizante && (
                    <small className="error-message">{errors.nombre_simpatizante}</small>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="usuario_simpatizante">Nombre de Usuario *</label>
                  <input
                    type="text"
                    id="usuario_simpatizante"
                    name="usuario_simpatizante"
                    value={formData.usuario_simpatizante}
                    onChange={handleChange}
                    required
                    className={errors.usuario_simpatizante ? 'error' : ''}
                  />
                  {errors.usuario_simpatizante && (
                    <small className="error-message">{errors.usuario_simpatizante}</small>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="password_simpatizante">Contraseña *</label>
                  <input
                    type="password"
                    id="password_simpatizante"
                    name="password_simpatizante"
                    value={formData.password_simpatizante}
                    onChange={handleChange}
                    required
                    className={errors.password_simpatizante ? 'error' : ''}
                  />
                  {errors.password_simpatizante && (
                    <small className="error-message">{errors.password_simpatizante}</small>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="cedula_simpatizante">Cédula *</label>
                  <input
                    type="text"
                    id="cedula_simpatizante"
                    name="cedula_simpatizante"
                    value={formData.cedula_simpatizante}
                    onChange={handleCedulaChange}
                    maxLength="13"
                    required
                    className={errors.cedula_simpatizante ? 'error' : ''}
                  />
                  <small className="form-hint">Formato: 000-0000000-0</small>
                  {errors.cedula_simpatizante && (
                    <small className="error-message">{errors.cedula_simpatizante}</small>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="telefono_simpatizante">Teléfono *</label>
                  <input
                    type="tel"
                    id="telefono_simpatizante"
                    name="telefono_simpatizante"
                    value={formData.telefono_simpatizante}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email_simpatizante">Correo Electrónico (opcional)</label>
                  <input
                    type="email"
                    id="email_simpatizante"
                    name="email_simpatizante"
                    value={formData.email_simpatizante}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="colegio_electoral">Colegio Electoral *</label>
                  <input
                    type="text"
                    id="colegio_electoral"
                    name="colegio_electoral"
                    value={formData.colegio_electoral}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="provincia">Provincia *</label>
                  <select
                    id="provincia"
                    name="provincia"
                    value={formData.provincia}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Seleccione provincia</option>
                    {provincias.map(prov => (
                      <option key={prov} value={prov}>{prov}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="municipio">Municipio *</label>
                  <select
                    id="municipio"
                    name="municipio"
                    value={formData.municipio}
                    onChange={handleChange}
                    required
                    disabled={!formData.provincia}
                  >
                    <option value="">Seleccione municipio</option>
                    {municipios.map(mun => (
                      <option key={mun} value={mun}>{mun}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="direccion">Dirección / Sector *</label>
                  <input
                    type="text"
                    id="direccion"
                    name="direccion"
                    value={formData.direccion}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="fecha_nacimiento">Fecha de Nacimiento *</label>
                  <input
                    type="date"
                    id="fecha_nacimiento"
                    name="fecha_nacimiento"
                    value={formData.fecha_nacimiento}
                    onChange={handleChange}
                    required
                    className={errors.fecha_nacimiento ? 'error' : ''}
                  />
                  {edad !== null && (
                    <div className="age-display valid">
                      <strong>Edad: {edad} años</strong>
                    </div>
                  )}
                  {errors.fecha_nacimiento && (
                    <small className="error-message">{errors.fecha_nacimiento}</small>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="colaborar">¿Le interesa colaborar en actividades del partido?</label>
                  <select
                    id="colaborar"
                    name="colaborar"
                    value={formData.colaborar}
                    onChange={handleChange}
                  >
                    <option value="si">Sí</option>
                    <option value="no">No</option>
                    <option value="talvez">Tal vez</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="acepta_invitaciones"
                    checked={formData.acepta_invitaciones}
                    onChange={handleChange}
                    required
                  />
                  <span className="checkmark"></span>
                  Acepto recibir invitaciones a eventos del JRM y el PRM
                </label>
                {errors.acepta_invitaciones && (
                  <small className="error-message">{errors.acepta_invitaciones}</small>
                )}
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  Registrar Simpatizante
                </button>
                <button 
                  type="button" 
                  className="btn btn-link"
                  onClick={() => navigate('/')}
                >
                  Volver al inicio
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

export default RegistroSimpatizante

