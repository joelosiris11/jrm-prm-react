import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getProvincias, getMunicipios } from '../utils/municipios'
import { registerDirigente } from '../services/authService'
import { checkCedulaExists } from '../services/validationService'
import './Registro.css'

function RegistroDirigente() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    nombre_dirigente: '',
    usuario_dirigente: '',
    password_dirigente: '',
    cedula_dirigente: '',
    telefono_dirigente: '',
    email_dirigente: '',
    colegio_electoral: '',
    provincia: '',
    municipio: '',
    cargo: '',
    zona_comite: '',
    acepta_notificaciones: false
  })
  const [provincias, setProvincias] = useState([])
  const [municipios, setMunicipios] = useState([])
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    setProvincias(getProvincias())
  }, [])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))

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
    setFormData(prev => ({ ...prev, cedula_dirigente: formatted }))
    
    // Validar cédula duplicada cuando esté completa
    if (/^\d{3}-\d{7}-\d{1}$/.test(formatted)) {
      const checkResult = await checkCedulaExists(formatted)
      if (checkResult.exists) {
        setErrors(prev => ({
          ...prev,
          cedula_dirigente: checkResult.message
        }))
      } else if (errors.cedula_dirigente && errors.cedula_dirigente.includes('ya está registrada')) {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors.cedula_dirigente
          return newErrors
        })
      }
    }
  }

  const validate = () => {
    const newErrors = {}

    if (!formData.nombre_dirigente.trim()) {
      newErrors.nombre_dirigente = 'El nombre es obligatorio'
    }

    if (!formData.usuario_dirigente.trim()) {
      newErrors.usuario_dirigente = 'El usuario es obligatorio'
    }

    if (!formData.password_dirigente || formData.password_dirigente.length < 6) {
      newErrors.password_dirigente = 'La contraseña debe tener al menos 6 caracteres'
    }

    if (!/^\d{3}-\d{7}-\d{1}$/.test(formData.cedula_dirigente)) {
      newErrors.cedula_dirigente = 'La cédula debe tener el formato 000-0000000-0'
    }

    if (!formData.email_dirigente || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email_dirigente)) {
      newErrors.email_dirigente = 'Ingrese un email válido'
    }

    if (!formData.acepta_notificaciones) {
      newErrors.acepta_notificaciones = 'Debe aceptar recibir notificaciones'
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
    const cedulaCheck = await checkCedulaExists(formData.cedula_dirigente)
    if (cedulaCheck.exists) {
      setErrors(prev => ({
        ...prev,
        cedula_dirigente: cedulaCheck.message
      }))
      return
    }

    try {
      const result = await registerDirigente({
        nombre: formData.nombre_dirigente,
        usuario: formData.usuario_dirigente,
        email: formData.email_dirigente,
        password: formData.password_dirigente,
        cedula: formData.cedula_dirigente,
        telefono: formData.telefono_dirigente,
        colegio_electoral: formData.colegio_electoral,
        provincia: formData.provincia,
        municipio: formData.municipio,
        cargo: formData.cargo,
        zona_comite: formData.zona_comite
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
      console.error('Error al registrar dirigente:', error)
      alert('Error al registrar. Por favor, intenta de nuevo.')
    }
  }

  return (
    <section className="registro-section">
      <div className="container">
        <div className="form-container">
          <div className="form-header">
            <h2>Registro de Dirigente JRM</h2>
            <p>Completa el formulario para registrarte como dirigente de la Juventud Revolucionaria Moderna</p>
          </div>
          
          {submitted ? (
            <div className="success-message">
              <i className="fas fa-check-circle"></i>
              <h3>¡Registro exitoso!</h3>
              <p>Tu cuenta de dirigente ha sido creada. Ya puedes iniciar sesión.</p>
            </div>
          ) : (
            <form className="registration-form" onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="nombre_dirigente">Nombre Completo *</label>
                  <input
                    type="text"
                    id="nombre_dirigente"
                    name="nombre_dirigente"
                    value={formData.nombre_dirigente}
                    onChange={handleChange}
                    required
                    className={errors.nombre_dirigente ? 'error' : ''}
                  />
                  {errors.nombre_dirigente && (
                    <small className="error-message">{errors.nombre_dirigente}</small>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="usuario_dirigente">Nombre de Usuario *</label>
                  <input
                    type="text"
                    id="usuario_dirigente"
                    name="usuario_dirigente"
                    value={formData.usuario_dirigente}
                    onChange={handleChange}
                    required
                    className={errors.usuario_dirigente ? 'error' : ''}
                  />
                  {errors.usuario_dirigente && (
                    <small className="error-message">{errors.usuario_dirigente}</small>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="password_dirigente">Contraseña *</label>
                  <input
                    type="password"
                    id="password_dirigente"
                    name="password_dirigente"
                    value={formData.password_dirigente}
                    onChange={handleChange}
                    required
                    className={errors.password_dirigente ? 'error' : ''}
                  />
                  {errors.password_dirigente && (
                    <small className="error-message">{errors.password_dirigente}</small>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="cedula_dirigente">Cédula *</label>
                  <input
                    type="text"
                    id="cedula_dirigente"
                    name="cedula_dirigente"
                    value={formData.cedula_dirigente}
                    onChange={handleCedulaChange}
                    maxLength="13"
                    required
                    className={errors.cedula_dirigente ? 'error' : ''}
                  />
                  <small className="form-hint">Formato: 000-0000000-0</small>
                  {errors.cedula_dirigente && (
                    <small className="error-message">{errors.cedula_dirigente}</small>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="telefono_dirigente">Teléfono *</label>
                  <input
                    type="tel"
                    id="telefono_dirigente"
                    name="telefono_dirigente"
                    value={formData.telefono_dirigente}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email_dirigente">Correo Electrónico *</label>
                  <input
                    type="email"
                    id="email_dirigente"
                    name="email_dirigente"
                    value={formData.email_dirigente}
                    onChange={handleChange}
                    required
                    className={errors.email_dirigente ? 'error' : ''}
                  />
                  {errors.email_dirigente && (
                    <small className="error-message">{errors.email_dirigente}</small>
                  )}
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
                  <label htmlFor="cargo">Cargo *</label>
                  <select
                    id="cargo"
                    name="cargo"
                    value={formData.cargo}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Seleccionar cargo</option>
                    <option value="coordinador">Coordinador</option>
                    <option value="delegado">Delegado</option>
                    <option value="promotor">Promotor</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="zona_comite">Zona o Comité *</label>
                  <input
                    type="text"
                    id="zona_comite"
                    name="zona_comite"
                    value={formData.zona_comite}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="acepta_notificaciones"
                    checked={formData.acepta_notificaciones}
                    onChange={handleChange}
                    required
                  />
                  <span className="checkmark"></span>
                  Acepto recibir notificaciones e invitaciones a eventos del JRM y el PRM
                </label>
                {errors.acepta_notificaciones && (
                  <small className="error-message">{errors.acepta_notificaciones}</small>
                )}
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  Registrar Dirigente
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

export default RegistroDirigente

