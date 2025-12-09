import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { hasAdmin, createFirstAdmin } from '../services/adminService'
import { login } from '../services/authService'
import './CreateFirstAdmin.css'

function CreateFirstAdmin() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    checkAdminExists()
  }, [])

  const checkAdminExists = async () => {
    try {
      const exists = await hasAdmin()
      if (exists) {
        // Si ya existe un admin, redirigir al login
        navigate('/')
      }
      // Si no existe o hay error, mostrar el formulario
    } catch (error) {
      console.error('Error al verificar admin:', error)
      // En caso de error, mostrar el formulario para permitir creación
    } finally {
      setChecking(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Limpiar error del campo
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[name]
        return newErrors
      })
    }
  }

  const validate = () => {
    const newErrors = {}

    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es obligatorio'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'El email es obligatorio'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email inválido'
    }

    if (!formData.password) {
      newErrors.password = 'La contraseña es obligatoria'
    } else if (formData.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres'
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validate()) {
      return
    }

    setLoading(true)
    try {
      const result = await createFirstAdmin({
        nombre: formData.nombre,
        email: formData.email,
        password: formData.password
      })

      if (result.success) {
        // Iniciar sesión automáticamente
        const loginResult = await login(formData.email, formData.password)
        
        if (loginResult.success) {
          setSubmitted(true)
          setTimeout(() => {
            navigate('/admin-dashboard')
          }, 2000)
        } else {
          alert('Admin creado pero error al iniciar sesión. Por favor, inicia sesión manualmente.')
          navigate('/')
        }
      } else {
        // Mostrar error más detallado
        let errorMsg = result.error || 'Error desconocido'
        
        // Si es error de configuración, mostrar instrucciones
        if (result.errorCode === 'auth/configuration-not-found' || 
            errorMsg.includes('Authentication no está habilitado')) {
          errorMsg = `${errorMsg}\n\nPor favor:\n1. Ve a Firebase Console\n2. Proyecto: jrmredux\n3. Authentication → Get Started\n4. Habilita "Email/Password"\n5. Recarga esta página`
        }
        
        alert(errorMsg)
      }
    } catch (error) {
      console.error('Error al crear admin:', error)
      alert('Error al crear administrador. Por favor, intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  if (checking) {
    return (
      <div className="create-admin-page">
        <div className="container">
          <div className="loading-container">Verificando sistema...</div>
        </div>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="create-admin-page">
        <div className="container">
          <div className="success-message">
            <i className="fas fa-check-circle"></i>
            <h2>¡Administrador creado exitosamente!</h2>
            <p>Redirigiendo al panel de administración...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="create-admin-page">
      <div className="container">
        <div className="create-admin-container">
          <div className="create-admin-header">
            <div className="admin-icon">
              <i className="fas fa-user-shield"></i>
            </div>
            <h1>Configuración Inicial</h1>
            <p className="subtitle">
              Bienvenido a la plataforma JRM-PRM. Necesitas crear el primer administrador del sistema.
            </p>
          </div>

          <form className="create-admin-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="nombre">
                Nombre Completo <span className="required">*</span>
              </label>
              <input
                type="text"
                id="nombre"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
                className={errors.nombre ? 'error' : ''}
                placeholder="Ej: Juan Pérez"
                autoComplete="name"
              />
              {errors.nombre && (
                <small className="error-message">{errors.nombre}</small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="email">
                Email <span className="required">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className={errors.email ? 'error' : ''}
                placeholder="admin@jrm.do"
                autoComplete="username"
              />
              {errors.email && (
                <small className="error-message">{errors.email}</small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password">
                Contraseña <span className="required">*</span>
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                className={errors.password ? 'error' : ''}
                placeholder="Mínimo 6 caracteres"
                autoComplete="new-password"
              />
              {errors.password && (
                <small className="error-message">{errors.password}</small>
              )}
              <small className="form-hint">La contraseña debe tener al menos 6 caracteres</small>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">
                Confirmar Contraseña <span className="required">*</span>
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                className={errors.confirmPassword ? 'error' : ''}
                placeholder="Repite la contraseña"
                autoComplete="new-password"
              />
              {errors.confirmPassword && (
                <small className="error-message">{errors.confirmPassword}</small>
              )}
            </div>

            <div className="form-actions">
              <button 
                type="submit" 
                className="btn btn-primary btn-large"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Creando administrador...
                  </>
                ) : (
                  <>
                    <i className="fas fa-user-shield"></i>
                    Crear Administrador
                  </>
                )}
              </button>
            </div>

            <div className="info-box">
              <i className="fas fa-info-circle"></i>
              <p>
                <strong>Importante:</strong> Este será el administrador principal del sistema. 
                Asegúrate de guardar estas credenciales en un lugar seguro.
              </p>
            </div>

            <div className="warning-box">
              <i className="fas fa-exclamation-triangle"></i>
              <div>
                <strong>⚠️ Antes de crear el admin:</strong>
                <p>Asegúrate de haber habilitado Firebase Authentication en Firebase Console:</p>
                <ol>
                  <li>Ve a <a href="https://console.firebase.google.com/project/jrmredux/authentication" target="_blank" rel="noopener noreferrer">Firebase Console → Authentication</a></li>
                  <li>Haz clic en "Get Started" si es la primera vez</li>
                  <li>Habilita "Email/Password" como método de sign-in</li>
                  <li>Guarda los cambios</li>
                </ol>
                <p>Si ves un error de "configuration-not-found", significa que Authentication no está habilitado.</p>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default CreateFirstAdmin

