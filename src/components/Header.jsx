import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import LoginModal from './LoginModal'
import './Header.css'

function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const dropdownRef = useRef(null)
  const menuRef = useRef(null)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const isActive = (path) => location.pathname === path

  const handleLogout = () => {
    logout()
    setIsMenuOpen(false)
    navigate('/')
  }

  // Cerrar menú al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false)
      }
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false)
      }
    }

    if (isMenuOpen || isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isMenuOpen, isDropdownOpen])

  // Cerrar menú móvil al cambiar de ruta
  useEffect(() => {
    setIsMenuOpen(false)
  }, [location])

  const handleScrollTo = (id) => {
    if (location.pathname !== '/') {
      navigate('/')
      setTimeout(() => {
        const element = document.getElementById(id)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 100)
    } else {
      const element = document.getElementById(id)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }
    setIsMenuOpen(false)
  }

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen)
  }

  return (
    <>
      <header className={`header ${scrolled ? 'scrolled' : ''}`}>
        <div className="container">
          <Link to="/" className="nav-brand">
            <img src="/logo.png" alt="JRM Logo" className="logo" />
            <div className="brand-text">
              <span>Juventud Revolucionaria Moderna</span>
            </div>
          </Link>
          
          <nav 
            ref={menuRef}
            className={`nav-menu ${isMenuOpen ? 'active' : ''}`} 
            id="navMenu"
          >
            <Link 
              to="/" 
              className={`nav-link ${isActive('/') ? 'active' : ''}`}
              onClick={() => setIsMenuOpen(false)}
            >
              <i className="fas fa-home"></i>
              <span>Inicio</span>
            </Link>
            
            <div 
              ref={dropdownRef}
              className="nav-dropdown"
              onMouseEnter={() => {
                if (!window.matchMedia('(max-width: 768px)').matches) {
                  setIsDropdownOpen(true)
                }
              }}
              onMouseLeave={(e) => {
                if (!window.matchMedia('(max-width: 768px)').matches) {
                  // Verificar si el mouse se está moviendo al dropdown
                  const relatedTarget = e.relatedTarget
                  if (!dropdownRef.current?.contains(relatedTarget)) {
                    setIsDropdownOpen(false)
                  }
                }
              }}
            >
              <button 
                type="button"
                className="nav-link dropdown-toggle"
                onClick={toggleDropdown}
                aria-expanded={isDropdownOpen}
                aria-haspopup="true"
              >
                <i className="fas fa-user-plus"></i>
                <span>Registro</span>
                <i className={`fas fa-chevron-down ${isDropdownOpen ? 'rotate' : ''}`}></i>
              </button>
              <div 
                className={`dropdown-content ${isDropdownOpen ? 'show' : ''}`}
                onMouseEnter={() => {
                  if (!window.matchMedia('(max-width: 768px)').matches) {
                    setIsDropdownOpen(true)
                  }
                }}
                onMouseLeave={() => {
                  if (!window.matchMedia('(max-width: 768px)').matches) {
                    setIsDropdownOpen(false)
                  }
                }}
              >
                <Link 
                  to="/registro-dirigente"
                  onClick={() => {
                    setIsMenuOpen(false)
                    setIsDropdownOpen(false)
                  }}
                >
                  <i className="fas fa-user-tie"></i>
                  Dirigente JRM
                </Link>
                <Link 
                  to="/registro-simpatizante"
                  onClick={() => {
                    setIsMenuOpen(false)
                    setIsDropdownOpen(false)
                  }}
                >
                  <i className="fas fa-users"></i>
                  Simpatizante
                </Link>
              </div>
            </div>

            {!user ? (
              <a 
                href="#" 
                className="nav-link" 
                onClick={(e) => {
                  e.preventDefault()
                  setIsLoginModalOpen(true)
                  setIsMenuOpen(false)
                }}
              >
                <i className="fas fa-sign-in-alt"></i>
                <span>Iniciar Sesión</span>
              </a>
            ) : (
              <>
                {user.role === 'admin' ? (
                  <Link 
                    to="/admin-dashboard" 
                    className={`nav-link ${isActive('/admin-dashboard') ? 'active' : ''}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <i className="fas fa-cogs"></i>
                    <span>Admin</span>
                  </Link>
                ) : (
                  <Link 
                    to="/dashboard-dirigente" 
                    className={`nav-link ${isActive('/dashboard-dirigente') ? 'active' : ''}`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <i className="fas fa-tachometer-alt"></i>
                    <span>Dashboard</span>
                  </Link>
                )}
                <a 
                  href="#" 
                  className="nav-link" 
                  onClick={(e) => {
                    e.preventDefault()
                    handleLogout()
                  }}
                >
                  <i className="fas fa-sign-out-alt"></i>
                  <span>Cerrar Sesión</span>
                </a>
              </>
            )}

            <button
              type="button"
              className="nav-link"
              onClick={() => handleScrollTo('about')}
            >
              <i className="fas fa-info-circle"></i>
              <span>Acerca de</span>
            </button>
            
            <button
              type="button"
              className="nav-link"
              onClick={() => handleScrollTo('contact')}
            >
              <i className="fas fa-phone"></i>
              <span>Contacto</span>
            </button>
          </nav>
          
          <button 
            className="menu-toggle" 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            <i className={`fas ${isMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
          </button>
        </div>
      </header>
      
      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
      />
    </>
  )
}

export default Header

