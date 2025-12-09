import './Features.css'

function Features() {
  const features = [
    {
      emoji: '👥',
      icon: 'users',
      title: 'Gestión de Simpatizantes',
      description: 'Registra y gestiona simpatizantes de manera eficiente con herramientas modernas',
      color: 'primary',
      badge: 'Popular'
    },
    {
      emoji: '📞',
      icon: 'phone',
      title: 'Confirmación de Llamadas',
      description: 'Sistema de seguimiento y confirmación de contactos con historial completo',
      color: 'success',
      badge: 'Nuevo'
    },
    {
      emoji: '📊',
      icon: 'chart-bar',
      title: 'Reportes Detallados',
      description: 'Obtén reportes en PDF y Excel con análisis estadísticos completos',
      color: 'info',
      badge: 'Pro'
    },
    {
      emoji: '🔔',
      icon: 'bell',
      title: 'Notificaciones',
      description: 'Mantén informados a los simpatizantes sobre eventos mediante múltiples canales',
      color: 'warning',
      badge: 'Hot'
    },
    {
      emoji: '🗺️',
      icon: 'map-marked-alt',
      title: 'Gestión Territorial',
      description: 'Organiza y gestiona por provincias, municipios y zonas con mapas interactivos',
      color: 'primary',
      badge: 'Cool'
    },
    {
      emoji: '🔒',
      icon: 'shield-alt',
      title: 'Seguridad y Privacidad',
      description: 'Protección de datos con encriptación y cumplimiento de normativas',
      color: 'success',
      badge: 'Seguro'
    }
  ]

  return (
    <section id="features" className="features">
      <div className="container">
        <div className="section-header">
          <div className="section-badge">
            <span className="badge-emoji">✨</span>
            <span>Características</span>
          </div>
          <h2 className="section-title">
            ¿Qué puedes hacer en nuestra <span className="highlight">plataforma</span>?
          </h2>
          <p className="section-subtitle">
            Herramientas poderosas diseñadas para facilitar la gestión del movimiento juvenil 🚀
          </p>
        </div>
        <div className="features-grid">
          {features.map((feature, index) => (
            <div key={index} className={`feature-card feature-card-${feature.color}`}>
              <div className="feature-badge">{feature.badge}</div>
              <div className={`feature-icon feature-icon-${feature.color}`}>
                <div className="feature-emoji">{feature.emoji}</div>
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
              <div className="feature-shine"></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Features

