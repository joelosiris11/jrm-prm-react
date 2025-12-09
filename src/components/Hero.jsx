import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './Hero.css'

function Hero() {
  const [currentImage, setCurrentImage] = useState(0)

  // Imágenes de placeholder relacionadas con juventud, liderazgo y comunidad
  // En un proyecto real, estas serían fotos reales de actividades de la JRM
  const images = [
    "https://images.unsplash.com/photo-1529070538774-1843cb3265df?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80", // Grupo de jóvenes
    "https://images.unsplash.com/photo-1517048676732-d65bc937f952?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80", // Reunión/Liderazgo
    "https://images.unsplash.com/photo-1531545514256-b1400bc00f31?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80", // Comunidad/Evento
    "https://images.unsplash.com/photo-1577962917302-cd874c4e31d2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80"  // Trabajo en equipo
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % images.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [images.length])

  return (
    <section className="hero">
      {/* Carrusel de Fondo */}
      <div className="hero-carousel">
        {images.map((img, index) => (
          <div
            key={index}
            className={`carousel-slide ${index === currentImage ? 'active' : ''}`}
            style={{ backgroundImage: `url(${img})` }}
          ></div>
        ))}
        <div className="hero-overlay"></div>
      </div>

      <div className="container">
        <div className="hero-content-centered">
          <div className="hero-text-centered">
            <div className="hero-badge-simple">
              <span className="badge-text">Juventud Revolucionaria Moderna</span>
            </div>

            <h1 className="hero-title-centered">
              Comité Afectivo <span className="text-highlight">JRM</span>
            </h1>

            <p className="hero-description-centered">
              La plataforma digital que conecta y empodera a la juventud dominicana.
              Gestiona, organiza y construye el futuro de nuestro país.
            </p>

            <div className="hero-buttons-centered">
              <Link to="/registro-dirigente" className="btn btn-primary btn-large">
                <span>Soy Dirigente</span>
              </Link>
              <Link to="/registro-simpatizante" className="btn btn-warning btn-large">
                <span>Quiero Unirme</span>
              </Link>
            </div>

            <div className="hero-stats-simple">
              <div className="stat-item">
                <span className="stat-number">500+</span>
                <span className="stat-label">Dirigentes</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="stat-number">5K+</span>
                <span className="stat-label">Simpatizantes</span>
              </div>
              <div className="stat-divider"></div>
              <div className="stat-item">
                <span className="stat-number">31</span>
                <span className="stat-label">Provincias</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero

