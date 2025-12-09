import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './LoginModal.css'

function LoginModal({ isOpen, onClose }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await login(email, password)
      
      if (result.success) {
        onClose()
        // Redirigir según el rol del usuario
        if (result.user?.role === 'admin') {
          navigate('/admin-dashboard')
        } else {
          navigate('/dashboard-dirigente')
        }
      } else {
        setError(result.error || 'Email o contraseña incorrectos')
      }
    } catch (err) {
      setError('Error al iniciar sesión. Por favor, intenta de nuevo.')
      console.error('Error en login:', err)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content auth-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Iniciar Sesión</h2>
          <button className="close" onClick={onClose} aria-label="Cerrar">
            &times;
          </button>
        </div>
        
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
              placeholder="tu@email.com"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              id="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <button 
            type="submit" 
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>
        
        <div className="auth-links">
          <a href="/registro-dirigente" onClick={onClose}>
            ¿Eres dirigente? Regístrate aquí
          </a>
          <a href="/registro-simpatizante" onClick={onClose}>
            ¿Quieres ser simpatizante? Únete aquí
          </a>
        </div>
      </div>
    </div>
  )
}

export default LoginModal

